-- PeerGig: Full Database Migration & Schema
-- University Freelance Marketplace

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. ENUMS
DO $$ BEGIN
    CREATE TYPE user_role_type AS ENUM ('user', 'admin', 'super_admin');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE verification_status_type AS ENUM ('unverified', 'pending', 'verified', 'rejected', 'suspended');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE verification_method_type AS ENUM ('university_email', 'manual_evidence');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE gig_status_type AS ENUM ('draft', 'pending_approval', 'active', 'paused', 'rejected');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE package_tier_type AS ENUM ('basic', 'standard', 'premium');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE project_status_type AS ENUM ('open', 'in_progress', 'completed', 'closed', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE proposal_status_type AS ENUM ('pending', 'shortlisted', 'accepted', 'rejected');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE offer_status_type AS ENUM ('pending', 'accepted', 'rejected', 'expired', 'cancelled');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE order_status_type AS ENUM ('pending', 'accepted', 'in_progress', 'submitted', 'revision_requested', 'completed', 'cancelled', 'disputed');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
    CREATE TYPE report_status_type AS ENUM ('pending', 'investigating', 'resolved', 'dismissed');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- 3. UNIVERSITIES & DEPARTMENTS
CREATE TABLE IF NOT EXISTS universities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    email_domains TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    state TEXT NOT NULL DEFAULT 'Oyo',
    country TEXT NOT NULL DEFAULT 'Nigeria',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. PROFILES (Users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY, -- references auth.users(id)
    email TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    avatar_url TEXT,
    university_id UUID REFERENCES universities(id) ON DELETE SET NULL,
    university_name TEXT,
    department TEXT,
    academic_level TEXT NOT NULL DEFAULT '100 Level',
    bio TEXT,
    skills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    availability TEXT NOT NULL DEFAULT 'Available for work',
    role user_role_type NOT NULL DEFAULT 'user',
    verification_status verification_status_type NOT NULL DEFAULT 'unverified',
    verified_at TIMESTAMPTZ,
    rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    review_count INTEGER NOT NULL DEFAULT 0,
    completed_orders_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. VERIFICATION REQUESTS
CREATE TABLE IF NOT EXISTS verification_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    verification_type verification_method_type NOT NULL,
    university_email TEXT,
    email_otp_or_token TEXT,
    email_verified_at TIMESTAMPTZ,
    evidence_document_url TEXT,
    evidence_document_type TEXT,
    evidence_notes TEXT,
    status verification_status_type NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    reviewed_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 6. CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    slug TEXT NOT NULL UNIQUE,
    description TEXT,
    icon TEXT NOT NULL DEFAULT 'Briefcase',
    subcategories TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 7. GIGS
CREATE TABLE IF NOT EXISTS gigs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    slug TEXT NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    subcategory TEXT,
    description TEXT NOT NULL,
    search_tags TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    cover_image_url TEXT NOT NULL,
    status gig_status_type NOT NULL DEFAULT 'pending_approval',
    rejection_reason TEXT,
    is_deleted BOOLEAN NOT NULL DEFAULT false,
    starting_price NUMERIC(12,2) NOT NULL DEFAULT 0.00,
    views_count INTEGER NOT NULL DEFAULT 0,
    orders_count INTEGER NOT NULL DEFAULT 0,
    rating NUMERIC(3,2) NOT NULL DEFAULT 0.00,
    review_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- CONSTRAINT & TRIGGER: 3-GIG LIMIT PER FREELANCER
-- Enforce that a user cannot have more than 3 non-deleted gigs
CREATE OR REPLACE FUNCTION check_gig_creation_limit()
RETURNS TRIGGER AS $$
DECLARE
    active_gig_count INTEGER;
BEGIN
    -- Only check on INSERT or when restoring a deleted gig
    IF (TG_OP = 'INSERT') OR (TG_OP = 'UPDATE' AND OLD.is_deleted = true AND NEW.is_deleted = false) THEN
        SELECT COUNT(*)
        INTO active_gig_count
        FROM gigs
        WHERE user_id = NEW.user_id AND is_deleted = false AND id != COALESCE(NEW.id, '00000000-0000-0000-0000-000000000000'::UUID);

        IF active_gig_count >= 3 THEN
            RAISE EXCEPTION 'Gig creation limit reached. A freelancer can have a maximum of 3 non-deleted gigs.';
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_check_gig_limit ON gigs;
CREATE TRIGGER trigger_check_gig_limit
BEFORE INSERT OR UPDATE ON gigs
FOR EACH ROW
EXECUTE FUNCTION check_gig_creation_limit();

-- 8. GIG PACKAGES (Basic, Standard, Premium)
CREATE TABLE IF NOT EXISTS gig_packages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    package_tier package_tier_type NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(12,2) NOT NULL,
    delivery_time_days INTEGER NOT NULL DEFAULT 1,
    revisions INTEGER NOT NULL DEFAULT 1, -- -1 for unlimited
    features JSONB NOT NULL DEFAULT '[]'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(gig_id, package_tier)
);

-- 9. GIG EXTRAS
CREATE TABLE IF NOT EXISTS gig_extras (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    price NUMERIC(12,2) NOT NULL,
    additional_days INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 10. GIG FAQS
CREATE TABLE IF NOT EXISTS gig_faqs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
);

-- 11. GIG REQUIREMENTS (Questions for the client)
CREATE TABLE IF NOT EXISTS gig_requirements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    question TEXT NOT NULL,
    question_type TEXT NOT NULL DEFAULT 'text', -- 'text', 'textarea', 'multiple_choice', 'file'
    options TEXT[] DEFAULT ARRAY[]::TEXT[],
    is_required BOOLEAN NOT NULL DEFAULT true,
    sort_order INTEGER NOT NULL DEFAULT 0
);

-- 12. GIG GALLERY
CREATE TABLE IF NOT EXISTS gig_gallery (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    gig_id UUID NOT NULL REFERENCES gigs(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    is_cover BOOLEAN NOT NULL DEFAULT false,
    sort_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 13. PORTFOLIO ITEMS
CREATE TABLE IF NOT EXISTS portfolio_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    images TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    external_url TEXT,
    skills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 14. PROJECTS (Client Job Postings)
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    description TEXT NOT NULL,
    min_budget NUMERIC(12,2) NOT NULL,
    max_budget NUMERIC(12,2) NOT NULL,
    deadline TIMESTAMPTZ,
    required_skills TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    attachments TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    status project_status_type NOT NULL DEFAULT 'open',
    accepted_proposal_id UUID, -- self-referencing proposals later
    proposal_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 15. PROPOSALS (Freelancer Applications)
CREATE TABLE IF NOT EXISTS proposals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    cover_letter TEXT NOT NULL,
    proposed_price NUMERIC(12,2) NOT NULL,
    delivery_days INTEGER NOT NULL,
    portfolio_links TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    additional_notes TEXT,
    status proposal_status_type NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(project_id, freelancer_id)
);

-- 16. CONVERSATIONS
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_message_text TEXT,
    last_message_at TIMESTAMPTZ DEFAULT now(),
    last_message_sender_id UUID REFERENCES profiles(id) ON DELETE SET NULL
);

-- 17. CONVERSATION PARTICIPANTS
CREATE TABLE IF NOT EXISTS conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    last_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE(conversation_id, user_id)
);

-- 18. MESSAGES
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    attachments TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 19. ORDERS
CREATE TABLE IF NOT EXISTS orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT NOT NULL UNIQUE,
    buyer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    gig_id UUID REFERENCES gigs(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    proposal_id UUID REFERENCES proposals(id) ON DELETE SET NULL,
    package_name TEXT,
    title TEXT NOT NULL,
    description TEXT,
    price NUMERIC(12,2) NOT NULL,
    delivery_days INTEGER NOT NULL DEFAULT 3,
    revisions_allowed INTEGER NOT NULL DEFAULT 1,
    revisions_used INTEGER NOT NULL DEFAULT 0,
    deadline TIMESTAMPTZ,
    agreed_terms TEXT,
    status order_status_type NOT NULL DEFAULT 'accepted',
    delivery_note TEXT,
    delivery_attachments TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    delivered_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 20. CUSTOM OFFERS
CREATE TABLE IF NOT EXISTS custom_offers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    gig_id UUID REFERENCES gigs(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    price NUMERIC(12,2) NOT NULL,
    delivery_days INTEGER NOT NULL,
    revisions INTEGER NOT NULL DEFAULT 1,
    terms TEXT,
    status offer_status_type NOT NULL DEFAULT 'pending',
    created_order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 21. ORDER ACTIVITY
CREATE TABLE IF NOT EXISTS order_activity (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    actor_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action TEXT NOT NULL, -- 'created', 'accepted', 'work_started', 'work_submitted', 'revision_requested', 'completed', 'dispute_raised', 'cancelled'
    message TEXT,
    attachments TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 22. REVIEWS
CREATE TABLE IF NOT EXISTS reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE UNIQUE,
    reviewer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    gig_id UUID REFERENCES gigs(id) ON DELETE SET NULL,
    quality_rating INTEGER NOT NULL CHECK (quality_rating BETWEEN 1 AND 5),
    communication_rating INTEGER NOT NULL CHECK (communication_rating BETWEEN 1 AND 5),
    timeliness_rating INTEGER NOT NULL CHECK (timeliness_rating BETWEEN 1 AND 5),
    overall_rating NUMERIC(3,2) NOT NULL CHECK (overall_rating BETWEEN 1.00 AND 5.00),
    comment TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 23. NOTIFICATIONS
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL, -- 'message', 'proposal', 'offer', 'order', 'verification', 'review'
    link TEXT,
    is_read BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 24. REPORTS
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reporter_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    reported_user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    gig_id UUID REFERENCES gigs(id) ON DELETE SET NULL,
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    reason TEXT NOT NULL,
    details TEXT,
    status report_status_type NOT NULL DEFAULT 'pending',
    admin_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    resolved_at TIMESTAMPTZ
);

-- 25. ADMIN AUDIT LOGS
CREATE TABLE IF NOT EXISTS admin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    admin_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    target_type TEXT NOT NULL,
    target_id UUID,
    details JSONB DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 26. INDEXES FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_gigs_user_id ON gigs(user_id) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_gigs_status ON gigs(status) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_gigs_category ON gigs(category_id) WHERE is_deleted = false;
CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status);
CREATE INDEX IF NOT EXISTS idx_proposals_project_id ON proposals(project_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_messages_unread ON messages(recipient_id) WHERE is_read = false;
CREATE INDEX IF NOT EXISTS idx_orders_buyer ON orders(buyer_id);
CREATE INDEX IF NOT EXISTS idx_orders_freelancer ON orders(freelancer_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_unread ON notifications(user_id) WHERE is_read = false;

-- 27. ROW LEVEL SECURITY (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE gigs ENABLE ROW LEVEL SECURITY;
ALTER TABLE gig_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE gig_extras ENABLE ROW LEVEL SECURITY;
ALTER TABLE gig_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE gig_requirements ENABLE ROW LEVEL SECURITY;
ALTER TABLE gig_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE universities ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ POLICIES
CREATE POLICY "Public profiles are viewable by everyone" ON profiles FOR SELECT USING (true);
CREATE POLICY "Universities are viewable by everyone" ON universities FOR SELECT USING (true);
CREATE POLICY "Categories are viewable by everyone" ON categories FOR SELECT USING (true);
CREATE POLICY "Active gigs are viewable by everyone" ON gigs FOR SELECT USING (is_deleted = false AND (status = 'active' OR auth.uid() = user_id));
CREATE POLICY "Packages are viewable by everyone" ON gig_packages FOR SELECT USING (true);
CREATE POLICY "Gig extras are viewable by everyone" ON gig_extras FOR SELECT USING (true);
CREATE POLICY "Gig FAQs are viewable by everyone" ON gig_faqs FOR SELECT USING (true);
CREATE POLICY "Gig requirements are viewable by everyone" ON gig_requirements FOR SELECT USING (true);
CREATE POLICY "Gig gallery is viewable by everyone" ON gig_gallery FOR SELECT USING (true);
CREATE POLICY "Portfolio items are viewable by everyone" ON portfolio_items FOR SELECT USING (true);
CREATE POLICY "Open projects are viewable by everyone" ON projects FOR SELECT USING (true);
CREATE POLICY "Public reviews are viewable by everyone" ON reviews FOR SELECT USING (true);

-- USER OWNERSHIP POLICIES
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can manage own gigs" ON gigs FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own portfolio" ON portfolio_items FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can manage own projects" ON projects FOR ALL USING (auth.uid() = client_id);
CREATE POLICY "Users can view proposals for their project or their own proposals" ON proposals FOR SELECT USING (
    auth.uid() = freelancer_id OR auth.uid() IN (SELECT client_id FROM projects WHERE id = proposals.project_id)
);
CREATE POLICY "Freelancers can submit and update their proposals" ON proposals FOR INSERT WITH CHECK (auth.uid() = freelancer_id);
CREATE POLICY "Freelancers can update own proposal" ON proposals FOR UPDATE USING (auth.uid() = freelancer_id);

-- CONVERSATION & MESSAGES SECURITY
CREATE POLICY "Conversation participants can view conversation" ON conversations FOR SELECT USING (
    EXISTS (SELECT 1 FROM conversation_participants WHERE conversation_id = conversations.id AND user_id = auth.uid())
);
CREATE POLICY "Participants can view messages" ON messages FOR SELECT USING (
    sender_id = auth.uid() OR recipient_id = auth.uid()
);
CREATE POLICY "Participants can send messages" ON messages FOR INSERT WITH CHECK (
    sender_id = auth.uid()
);
CREATE POLICY "Recipients can update read status" ON messages FOR UPDATE USING (
    recipient_id = auth.uid()
);

-- OFFERS & ORDERS SECURITY
CREATE POLICY "Parties can view custom offers" ON custom_offers FOR SELECT USING (
    sender_id = auth.uid() OR recipient_id = auth.uid()
);
CREATE POLICY "Senders can create custom offers" ON custom_offers FOR INSERT WITH CHECK (
    sender_id = auth.uid()
);
CREATE POLICY "Parties can update custom offers" ON custom_offers FOR UPDATE USING (
    sender_id = auth.uid() OR recipient_id = auth.uid()
);

CREATE POLICY "Order parties can view orders" ON orders FOR SELECT USING (
    buyer_id = auth.uid() OR freelancer_id = auth.uid()
);
CREATE POLICY "Order parties can view activity" ON order_activity FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders WHERE id = order_activity.order_id AND (buyer_id = auth.uid() OR freelancer_id = auth.uid()))
);
CREATE POLICY "Order parties can insert activity" ON order_activity FOR INSERT WITH CHECK (
    actor_id = auth.uid()
);

-- VERIFICATION REQUEST SECURITY (PRIVATE!)
CREATE POLICY "Users can view and create own verification requests" ON verification_requests FOR ALL USING (
    auth.uid() = user_id
);

-- NOTIFICATIONS SECURITY
CREATE POLICY "Users can view and manage own notifications" ON notifications FOR ALL USING (
    auth.uid() = user_id
);

-- SEED DATA: UNIVERSITY OF IBADAN
INSERT INTO universities (name, code, email_domains, state, country)
VALUES (
    'University of Ibadan',
    'UI',
    ARRAY['@ui.edu.ng', '@stu.ui.edu.ng'],
    'Oyo',
    'Nigeria'
) -- AUTOMATIC PROFILE TRIGGER ON SIGNUP
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (
    id,
    email,
    full_name,
    username,
    department,
    academic_level,
    university_name,
    verification_status,
    role
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1) || floor(random() * 1000)::text),
    COALESCE(NEW.raw_user_meta_data->>'department', 'Computer Science'),
    COALESCE(NEW.raw_user_meta_data->>'academic_level', '100 Level'),
    COALESCE(NEW.raw_user_meta_data->>'university_name', 'University of Ibadan'),
    CASE 
      WHEN NEW.email LIKE '%@ui.edu.ng' OR NEW.email LIKE '%@stu.ui.edu.ng' THEN 'verified'::verification_status_type
      ELSE 'unverified'::verification_status_type
    END,
    'user'::user_role_type
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- SEED DATA: 12 CORE MARKETPLACE CATEGORIES
INSERT INTO categories (name, slug, description, icon, subcategories, sort_order) VALUES
('Graphics & Design', 'graphics-design', 'Logo design, brand identity, flyers, and illustrations', 'Palette', ARRAY['Logo Design', 'Brand Identity', 'Flyer & Posters', 'Social Media Graphics', 'UI/UX Design', 'Illustration'], 1),
('Website Design', 'website-design', 'Figma prototypes, web layouts, and landing page designs', 'Layout', ARRAY['Figma Design', 'Landing Pages', 'Responsive Web Design', 'E-commerce UI'], 2),
('Web & App Development', 'web-app-development', 'Frontend, full-stack, mobile apps, and custom web tools', 'Code', ARRAY['Frontend Development', 'Full-stack Web Apps', 'Mobile App Development', 'WordPress', 'API Integration', 'Bug Fixes'], 3),
('Writing & Content', 'writing-content', 'Articles, blog posts, copywriting, and academic writing', 'PenTool', ARRAY['Articles & Blog Posts', 'Copywriting', 'Resume & CV Writing', 'Proofreading & Editing', 'Technical Writing'], 4),
('Video & Animation', 'video-animation', 'Video editing, motion graphics, intros, and Reels/TikToks', 'Video', ARRAY['Video Editing', 'Motion Graphics', 'Short-form Video / TikTok', 'Subtitles & Captions', 'Animated Explainers'], 5),
('Photography', 'photography', 'Event photography, portraits, product shoots, and editing', 'Camera', ARRAY['Campus Photography', 'Portrait Shoots', 'Product Photography', 'Photo Retouching'], 6),
('Digital Marketing', 'digital-marketing', 'SEO, paid ads, campaign strategy, and growth marketing', 'TrendingUp', ARRAY['Search Engine Optimization', 'Paid Ads & PPC', 'Marketing Strategy', 'Email Marketing'], 7),
('Social Media Management', 'social-media-management', 'Content calendar, community management, and page growth', 'Share2', ARRAY['Instagram Management', 'X / Twitter Growth', 'LinkedIn Profile Optimization', 'Content Creation'], 8),
('Business & Virtual Assistance', 'business-virtual-assistance', 'Data entry, research, admin support, and presentations', 'Briefcase', ARRAY['Virtual Assistant', 'Data Entry & Cleaning', 'PowerPoint / Pitch Decks', 'Market Research'], 9),
('Tutoring & Academic Support', 'tutoring-academic-support', 'Peer tutoring, coding lessons, math, and exam prep', 'GraduationCap', ARRAY['Programming Tutoring', 'Mathematics & Stats', 'Science & Engineering', 'Language Learning'], 10),
('Fashion & Creative Services', 'fashion-creative-services', 'Custom tailoring, styling, crafts, and campus trends', 'Sparkles', ARRAY['Custom Clothing & Alterations', 'Fashion Styling', 'Beadwork & Crafts', 'Campus Merch'], 11),
('Other Services', 'other-services', 'Audio transcription, campus deliveries, and special tasks', 'MoreHorizontal', ARRAY['Audio Transcription', 'Event Planning', 'Survey Distribution', 'Miscellaneous'], 12)
ON CONFLICT (name) DO NOTHING;
