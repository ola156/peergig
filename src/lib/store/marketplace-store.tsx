'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Profile,
  Gig,
  Project,
  Proposal,
  Conversation,
  Message,
  CustomOffer,
  Order,
  OrderActivity,
  Review,
  Notification,
  VerificationRequest,
  Report,
  Category,
  University,
  AcademicLevel,
  GigStatus,
} from '../types';
import {
  INITIAL_PROFILES,
  INITIAL_GIGS,
  INITIAL_PROJECTS,
  INITIAL_PROPOSALS,
  INITIAL_CONVERSATIONS,
  INITIAL_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_ORDER_ACTIVITIES,
  INITIAL_REVIEWS,
  INITIAL_NOTIFICATIONS,
  INITIAL_VERIFICATIONS,
  INITIAL_CATEGORIES,
  INITIAL_UNIVERSITIES,
} from './mock-db';
import { createClient, isSupabaseConfigured } from '../supabase/client';

interface MarketplaceContextType {
  // Current session
  currentUser: Profile | null;
  setCurrentUser: (user: Profile | null) => void;
  switchUser: (userId: string) => void;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<{ success: boolean; error?: string }>;
  allUsers: Profile[];

  // Universities & Categories
  universities: University[];
  categories: Category[];

  // Gigs & 3-Gig Limit
  gigs: Gig[];
  getUserGigCount: (userId?: string) => number;
  canCreateGig: (userId?: string) => boolean;
  createGig: (gigData: Partial<Gig>) => Promise<{ success: boolean; gig?: Gig; error?: string }>;
  updateGig: (id: string, gigData: Partial<Gig>) => Promise<{ success: boolean; gig?: Gig; error?: string }>;
  deleteGig: (id: string) => Promise<{ success: boolean; error?: string }>;
  getGigById: (id: string) => Gig | undefined;

  // Projects & Proposals
  projects: Project[];
  proposals: Proposal[];
  createProject: (projectData: Partial<Project>) => Promise<{ success: boolean; project?: Project }>;
  submitProposal: (proposalData: Partial<Proposal>) => Promise<{ success: boolean; proposal?: Proposal; error?: string }>;
  acceptProposal: (proposalId: string) => Promise<{ success: boolean; order?: Order; error?: string }>;

  // Messaging & Badges
  conversations: Conversation[];
  messages: Message[];
  totalUnreadMessages: number;
  getConversationUnreadCount: (conversationId: string) => number;
  sendMessage: (conversationId: string, recipientId: string, content: string, attachments?: string[]) => Promise<Message>;
  markConversationAsRead: (conversationId: string) => void;
  getOrCreateConversation: (recipientId: string) => Conversation;

  // Custom Offers
  customOffers: CustomOffer[];
  sendCustomOffer: (offerData: Partial<CustomOffer>) => Promise<CustomOffer>;
  respondToOffer: (offerId: string, action: 'accept' | 'reject') => Promise<{ success: boolean; order?: Order; error?: string }>;

  // Orders
  orders: Order[];
  orderActivities: OrderActivity[];
  getOrderById: (orderId: string) => Order | undefined;
  submitOrderWork: (orderId: string, deliveryNote: string, attachments: string[]) => Promise<{ success: boolean; error?: string }>;
  requestOrderRevision: (orderId: string, revisionNote: string) => Promise<{ success: boolean; error?: string }>;
  approveOrderCompletion: (orderId: string) => Promise<{ success: boolean; error?: string }>;

  // Reviews
  reviews: Review[];
  createReview: (reviewData: {
    order_id: string;
    freelancer_id: string;
    gig_id?: string;
    quality_rating: number;
    communication_rating: number;
    timeliness_rating: number;
    comment: string;
  }) => Promise<{ success: boolean; error?: string }>;

  // Verification
  verifications: VerificationRequest[];
  verifyUniversityEmail: (email: string, code: string) => Promise<{ success: boolean; message: string }>;
  submitManualEvidence: (evidenceType: string, docUrl: string, notes: string) => Promise<{ success: boolean; message: string }>;
  adminReviewVerification: (requestId: string, status: 'verified' | 'rejected', reason?: string) => Promise<void>;

  // Notifications
  notifications: Notification[];
  totalUnreadNotifications: number;
  markNotificationAsRead: (id: string) => void;

  // Admin moderation
  adminModerateGig: (gigId: string, status: GigStatus, reason?: string) => Promise<void>;
  adminModerateProject: (projectId: string, status: any) => Promise<void>;
  adminSuspendUser: (userId: string, isSuspended: boolean) => Promise<void>;
  reports: Report[];
  submitReport: (reportData: Partial<Report>) => Promise<{ success: boolean }>;
}

const MarketplaceContext = createContext<MarketplaceContextType | undefined>(undefined);

export function MarketplaceProvider({ children }: { children: React.ReactNode }) {
  // Master lists
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [currentUser, setCurrentUser] = useState<Profile | null>(null);
  const [universities, setUniversities] = useState<University[]>(INITIAL_UNIVERSITIES);
  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [customOffers, setCustomOffers] = useState<CustomOffer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [orderActivities, setOrderActivities] = useState<OrderActivity[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [verifications, setVerifications] = useState<VerificationRequest[]>([]);
  const [reports, setReports] = useState<Report[]>([]);

  // Automatic Supabase synchronization when credentials are configured
  useEffect(() => {
    if (!isSupabaseConfigured()) {
      // In offline / preview demo mode without keys, provide starter datasets
      setProfiles(INITIAL_PROFILES);
      setGigs(INITIAL_GIGS);
      setProjects(INITIAL_PROJECTS);
      setProposals(INITIAL_PROPOSALS);
      setOrders(INITIAL_ORDERS);
      return;
    }

    const supabase = createClient();
    async function syncFromSupabase() {
      try {
        const [catRes, uniRes, profRes, gigRes, projRes, authUserRes] = await Promise.all([
          supabase.from('categories').select('*'),
          supabase.from('universities').select('*'),
          supabase.from('profiles').select('*'),
          supabase.from('gigs').select('*, packages:gig_packages(*), user:profiles(*)'),
          supabase.from('projects').select('*, client:profiles(*)'),
          supabase.auth.getUser(),
        ]);

        if (catRes.data && catRes.data.length > 0) {
          setCategories(catRes.data as Category[]);
        }
        if (uniRes.data && uniRes.data.length > 0) {
          setUniversities(uniRes.data as University[]);
        }
        if (profRes.data) {
          setProfiles(profRes.data as Profile[]);
        }

        // Authenticated user resolution
        if (authUserRes.data?.user) {
          const authId = authUserRes.data.user.id;
          const matched = profRes.data?.find((p) => p.id === authId);
          if (matched) {
            setCurrentUser(matched as Profile);
          } else {
            // Profile may be newly created or fetching directly
            const { data: singleProf } = await supabase.from('profiles').select('*').eq('id', authId).single();
            if (singleProf) setCurrentUser(singleProf as Profile);
          }
        } else {
          setCurrentUser(null);
        }

        if (gigRes.data) {
          setGigs(gigRes.data as any);
        }
        if (projRes.data) {
          setProjects(projRes.data as any);
        }
      } catch (err) {
        console.warn('Could not sync with Supabase tables, falling back to local state:', err);
      }
    }

    syncFromSupabase();
  }, []);

  // Load persisted state if exists
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('peergig_current_user_id');
      if (storedUser && !currentUser && profiles.length > 0) {
        const found = profiles.find((p) => p.id === storedUser);
        if (found) setCurrentUser(found);
      }
    } catch (e) {
      // ignore
    }
  }, [profiles]);

  const switchUser = (userId: string) => {
    const user = profiles.find((p) => p.id === userId);
    if (user) {
      setCurrentUser(user);
      try {
        localStorage.setItem('peergig_current_user_id', userId);
      } catch (e) {}
    }
  };

  const logout = async () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('peergig_current_user_id');
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        await supabase.auth.signOut();
      }
    } catch (e) {
      console.error('Logout error:', e);
    }
  };

  // ----------------------------------------------------
  // PROFILE UPDATES (persisted to Supabase when configured)
  // ----------------------------------------------------
  const updateProfile = async (
    updates: Partial<Profile>
  ): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    if (isSupabaseConfigured()) {
      const supabase = createClient();
      const { error } = await supabase.from('profiles').update(updates).eq('id', currentUser.id);
      if (error) return { success: false, error: error.message };
    }

    setProfiles((prev) => prev.map((p) => (p.id === currentUser.id ? { ...p, ...updates } : p)));
    setCurrentUser((prev) => (prev ? { ...prev, ...updates } : prev));
    return { success: true };
  };

  // ----------------------------------------------------
  // GIG CREATION & STRICT 3-GIG LIMIT
  // ----------------------------------------------------
  const getUserGigCount = (userId?: string): number => {
    const uid = userId || currentUser?.id;
    if (!uid) return 0;
    // Count active, draft, pending, paused, rejected, UNLESS is_deleted = true
    return gigs.filter((g) => g.user_id === uid && !g.is_deleted).length;
  };

  const canCreateGig = (userId?: string): boolean => {
    return getUserGigCount(userId) < 3;
  };

  const createGig = async (gigData: Partial<Gig>): Promise<{ success: boolean; gig?: Gig; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Authentication required' };

    // Strict 3-gig rule backend verification
    const currentCount = getUserGigCount(currentUser.id);
    if (currentCount >= 3) {
      return {
        success: false,
        error: 'You have reached your gig creation limit (3 gigs maximum). Manage or delete an existing gig to create another.',
      };
    }

    const newGigId = `gig-${Date.now()}`;
    const slug = (gigData.title || 'untitled-gig')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const newGig: Gig = {
      id: newGigId,
      user_id: currentUser.id,
      title: gigData.title || '',
      slug,
      category_id: gigData.category_id,
      category_name: categories.find((c) => c.id === gigData.category_id)?.name || 'General',
      subcategory: gigData.subcategory,
      description: gigData.description || '',
      search_tags: gigData.search_tags || [],
      cover_image_url: gigData.cover_image_url || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800',
      status: 'active', // default active in demo, or pending_approval
      is_deleted: false,
      starting_price: gigData.packages?.[0]?.price || 5000,
      views_count: 0,
      orders_count: 0,
      rating: 0,
      review_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      packages: gigData.packages || [],
      extras: gigData.extras || [],
      faqs: gigData.faqs || [],
      requirements: gigData.requirements || [],
      gallery: gigData.gallery || [],
      freelancer: currentUser,
    };

    setGigs((prev) => [newGig, ...prev]);

    if (isSupabaseConfigured()) {
      try {
        const supabase = createClient();
        supabase.from('gigs').insert({
          title: newGig.title,
          slug: newGig.slug,
          user_id: newGig.user_id,
          category_id: newGig.category_id,
          subcategory: newGig.subcategory,
          description: newGig.description,
          search_tags: newGig.search_tags,
          cover_image_url: newGig.cover_image_url,
          status: newGig.status,
          starting_price: newGig.starting_price,
        }).then(({ error }) => {
          if (error) console.warn('Supabase gig insert warning:', error.message);
        });
      } catch (err) {
        console.warn('Supabase gig insert error:', err);
      }
    }

    // Add notification
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: currentUser.id,
      title: 'Gig Created Successfully',
      message: `Your gig "${newGig.title}" is now published and visible to campus clients.`,
      type: 'order',
      link: `/gig/${newGig.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true, gig: newGig };
  };

  const updateGig = async (id: string, gigData: Partial<Gig>): Promise<{ success: boolean; gig?: Gig; error?: string }> => {
    const existing = gigs.find((g) => g.id === id);
    if (!existing) return { success: false, error: 'Gig not found' };

    const updated: Gig = {
      ...existing,
      ...gigData,
      starting_price: gigData.packages?.[0]?.price ?? existing.starting_price,
      updated_at: new Date().toISOString(),
    };

    setGigs((prev) => prev.map((g) => (g.id === id ? updated : g)));
    return { success: true, gig: updated };
  };

  const deleteGig = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const existing = gigs.find((g) => g.id === id);
    if (!existing) return { success: false, error: 'Gig not found' };

    // Soft delete releasing slot
    setGigs((prev) =>
      prev.map((g) => (g.id === id ? { ...g, is_deleted: true, status: 'paused' as GigStatus } : g))
    );
    return { success: true };
  };

  const getGigById = (id: string): Gig | undefined => {
    const gig = gigs.find((g) => g.id === id);
    if (!gig) return undefined;
    const author = profiles.find((p) => p.id === gig.user_id);
    return {
      ...gig,
      freelancer: author || gig.freelancer,
    };
  };

  // ----------------------------------------------------
  // PROJECTS & PROPOSALS
  // ----------------------------------------------------
  const createProject = async (projectData: Partial<Project>): Promise<{ success: boolean; project?: Project }> => {
    if (!currentUser) return { success: false };

    const newProject: Project = {
      id: `proj-${Date.now()}`,
      client_id: currentUser.id,
      title: projectData.title || '',
      category_id: projectData.category_id,
      category_name: categories.find((c) => c.id === projectData.category_id)?.name || 'General',
      description: projectData.description || '',
      min_budget: projectData.min_budget || 5000,
      max_budget: projectData.max_budget || 20000,
      deadline: projectData.deadline || new Date(Date.now() + 86400000 * 7).toISOString(),
      required_skills: projectData.required_skills || [],
      attachments: projectData.attachments || [],
      status: 'open',
      proposal_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      client: currentUser,
    };

    setProjects((prev) => [newProject, ...prev]);
    return { success: true, project: newProject };
  };

  const submitProposal = async (proposalData: Partial<Proposal>): Promise<{ success: boolean; proposal?: Proposal; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Authentication required' };
    if (!proposalData.project_id) return { success: false, error: 'Project ID required' };

    // Check if already applied
    const existing = proposals.find(
      (p) => p.project_id === proposalData.project_id && p.freelancer_id === currentUser.id
    );
    if (existing) {
      return { success: false, error: 'You have already submitted a proposal for this project.' };
    }

    const newProposal: Proposal = {
      id: `prop-${Date.now()}`,
      project_id: proposalData.project_id,
      freelancer_id: currentUser.id,
      cover_letter: proposalData.cover_letter || '',
      proposed_price: proposalData.proposed_price || 10000,
      delivery_days: proposalData.delivery_days || 3,
      portfolio_links: proposalData.portfolio_links || [],
      additional_notes: proposalData.additional_notes || '',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      freelancer: currentUser,
    };

    setProposals((prev) => [newProposal, ...prev]);

    // Increment proposal_count on project
    setProjects((prev) =>
      prev.map((pr) => (pr.id === proposalData.project_id ? { ...pr, proposal_count: pr.proposal_count + 1 } : pr))
    );

    // Notify project client
    const targetProject = projects.find((p) => p.id === proposalData.project_id);
    if (targetProject) {
      const notif: Notification = {
        id: `notif-${Date.now()}`,
        user_id: targetProject.client_id,
        title: 'New Proposal Received',
        message: `${currentUser.full_name} submitted a proposal for "${targetProject.title}".`,
        type: 'proposal',
        link: `/project/${targetProject.id}`,
        is_read: false,
        created_at: new Date().toISOString(),
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    return { success: true, proposal: newProposal };
  };

  const acceptProposal = async (proposalId: string): Promise<{ success: boolean; order?: Order; error?: string }> => {
    const proposal = proposals.find((p) => p.id === proposalId);
    if (!proposal) return { success: false, error: 'Proposal not found' };

    const project = projects.find((p) => p.id === proposal.project_id);
    if (!project) return { success: false, error: 'Project not found' };

    if (!currentUser || project.client_id !== currentUser.id) {
      return { success: false, error: 'Only the project owner can accept a proposal.' };
    }

    if (project.accepted_proposal_id) {
      return { success: false, error: 'A proposal has already been accepted for this project.' };
    }

    // 1. Mark accepted proposal & reject all other proposals for this project
    setProposals((prev) =>
      prev.map((p) => {
        if (p.project_id === project.id) {
          return {
            ...p,
            status: p.id === proposalId ? 'accepted' : 'rejected',
          };
        }
        return p;
      })
    );

    // 2. Update project status
    setProjects((prev) =>
      prev.map((pr) =>
        pr.id === project.id
          ? { ...pr, status: 'in_progress', accepted_proposal_id: proposalId }
          : pr
      )
    );

    // 3. Create Order
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: `PG-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      buyer_id: currentUser.id,
      freelancer_id: proposal.freelancer_id,
      project_id: project.id,
      proposal_id: proposal.id,
      title: `Project: ${project.title}`,
      description: proposal.cover_letter,
      price: proposal.proposed_price,
      delivery_days: proposal.delivery_days,
      revisions_allowed: 2,
      revisions_used: 0,
      deadline: new Date(Date.now() + 86400000 * proposal.delivery_days).toISOString(),
      agreed_terms: `Agreed project deliverables as stated in proposal. Direct peer payment upon approved delivery. PeerGig does not hold or process funds.`,
      status: 'accepted',
      delivery_attachments: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    // 4. Add order activity
    const activity: OrderActivity = {
      id: `act-${Date.now()}`,
      order_id: newOrder.id,
      actor_id: currentUser.id,
      actor_name: currentUser.full_name,
      action: 'created',
      message: `Proposal accepted by client. Order created for ₦${newOrder.price.toLocaleString()}.`,
      attachments: [],
      created_at: new Date().toISOString(),
    };
    setOrderActivities((prev) => [activity, ...prev]);

    // 5. Notify Freelancer
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: proposal.freelancer_id,
      title: 'Proposal Accepted! 🚀',
      message: `${currentUser.full_name} accepted your proposal for "${project.title}". Order ${newOrder.order_number} is now active!`,
      type: 'order',
      link: `/dashboard/orders/${newOrder.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true, order: newOrder };
  };

  // ----------------------------------------------------
  // MESSAGING & UNREAD COUNTS
  // ----------------------------------------------------
  // Calculate total global unread count across all conversations for current user
  const totalUnreadMessages = messages.filter(
    (m) => m.recipient_id === currentUser?.id && !m.is_read
  ).length;

  const getConversationUnreadCount = (conversationId: string): number => {
    if (!currentUser) return 0;
    return messages.filter(
      (m) => m.conversation_id === conversationId && m.recipient_id === currentUser.id && !m.is_read
    ).length;
  };

  const getOrCreateConversation = (recipientId: string): Conversation => {
    if (!currentUser) throw new Error('Auth required');

    // Find existing conversation between these two
    const existingMsg = messages.find(
      (m) =>
        (m.sender_id === currentUser.id && m.recipient_id === recipientId) ||
        (m.sender_id === recipientId && m.recipient_id === currentUser.id)
    );

    if (existingMsg) {
      const conv = conversations.find((c) => c.id === existingMsg.conversation_id);
      if (conv) return conv;
    }

    // Create new conversation
    const newConv: Conversation = {
      id: `conv-${Date.now()}`,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      last_message_text: '',
      last_message_at: new Date().toISOString(),
      last_message_sender_id: currentUser.id,
    };

    setConversations((prev) => [newConv, ...prev]);
    return newConv;
  };

  const sendMessage = async (
    conversationId: string,
    recipientId: string,
    content: string,
    attachments: string[] = []
  ): Promise<Message> => {
    if (!currentUser) throw new Error('Auth required');

    const newMsg: Message = {
      id: `msg-${Date.now()}`,
      conversation_id: conversationId,
      sender_id: currentUser.id,
      recipient_id: recipientId,
      content,
      attachments,
      is_read: false,
      created_at: new Date().toISOString(),
      sender: currentUser,
    };

    setMessages((prev) => [...prev, newMsg]);

    // Update conversation preview and move to top
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== conversationId);
      const conv = prev.find((c) => c.id === conversationId) || {
        id: conversationId,
        created_at: new Date().toISOString(),
      };
      return [
        {
          ...conv,
          last_message_text: content,
          last_message_at: newMsg.created_at,
          last_message_sender_id: currentUser.id,
          updated_at: newMsg.created_at,
        },
        ...rest,
      ];
    });

    // Notify recipient
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: recipientId,
      title: `Message from ${currentUser.full_name}`,
      message: content.length > 50 ? `${content.substring(0, 50)}...` : content,
      type: 'message',
      link: `/dashboard/messages/${conversationId}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return newMsg;
  };

  const markConversationAsRead = (conversationId: string) => {
    if (!currentUser) return;
    setMessages((prev) =>
      prev.map((m) =>
        m.conversation_id === conversationId && m.recipient_id === currentUser.id
          ? { ...m, is_read: true }
          : m
      )
    );
  };

  // ----------------------------------------------------
  // CUSTOM OFFERS
  // ----------------------------------------------------
  const sendCustomOffer = async (offerData: Partial<CustomOffer>): Promise<CustomOffer> => {
    if (!currentUser) throw new Error('Auth required');

    const newOffer: CustomOffer = {
      id: `off-${Date.now()}`,
      conversation_id: offerData.conversation_id || '',
      sender_id: currentUser.id,
      recipient_id: offerData.recipient_id || '',
      gig_id: offerData.gig_id,
      title: offerData.title || 'Custom Service Offer',
      description: offerData.description || '',
      price: offerData.price || 10000,
      delivery_days: offerData.delivery_days || 3,
      revisions: offerData.revisions || 2,
      terms: offerData.terms || 'Direct peer payment upon approved delivery. PeerGig does not hold or process funds.',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      sender: currentUser,
    };

    setCustomOffers((prev) => [newOffer, ...prev]);

    // Send a chat message announcing the offer
    await sendMessage(
      newOffer.conversation_id,
      newOffer.recipient_id,
      `📋 [CUSTOM OFFER]: ${newOffer.title} for ₦${newOffer.price.toLocaleString()} (${newOffer.delivery_days} days delivery). Check details below.`
    );

    return newOffer;
  };

  const respondToOffer = async (
    offerId: string,
    action: 'accept' | 'reject'
  ): Promise<{ success: boolean; order?: Order; error?: string }> => {
    const offer = customOffers.find((o) => o.id === offerId);
    if (!offer) return { success: false, error: 'Offer not found' };

    if (!currentUser || offer.recipient_id !== currentUser.id) {
      return { success: false, error: 'Only the recipient can accept or reject this offer.' };
    }

    if (offer.status !== 'pending') {
      return { success: false, error: `This offer is already ${offer.status}.` };
    }

    if (action === 'reject') {
      setCustomOffers((prev) =>
        prev.map((o) => (o.id === offerId ? { ...o, status: 'rejected', updated_at: new Date().toISOString() } : o))
      );
      return { success: true };
    }

    // Accept offer: IDEMPOTENT ORDER CREATION
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      order_number: `PG-ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      buyer_id: currentUser.id,
      freelancer_id: offer.sender_id,
      gig_id: offer.gig_id,
      title: offer.title,
      description: offer.description,
      price: offer.price,
      delivery_days: offer.delivery_days,
      revisions_allowed: offer.revisions,
      revisions_used: 0,
      deadline: new Date(Date.now() + 86400000 * offer.delivery_days).toISOString(),
      agreed_terms: offer.terms || 'Direct peer payment upon approved delivery.',
      status: 'accepted',
      delivery_attachments: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    // Update offer status
    setCustomOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? { ...o, status: 'accepted', created_order_id: newOrder.id, updated_at: new Date().toISOString() }
          : o
      )
    );

    setOrders((prev) => [newOrder, ...prev]);

    // Order activity
    const activity: OrderActivity = {
      id: `act-${Date.now()}`,
      order_id: newOrder.id,
      actor_id: currentUser.id,
      actor_name: currentUser.full_name,
      action: 'created',
      message: `Custom offer accepted by buyer. Order placed for ₦${newOrder.price.toLocaleString()}.`,
      attachments: [],
      created_at: new Date().toISOString(),
    };
    setOrderActivities((prev) => [activity, ...prev]);

    // Notify offer creator
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: offer.sender_id,
      title: 'Custom Offer Accepted! 🎉',
      message: `${currentUser.full_name} accepted your offer "${offer.title}". Order ${newOrder.order_number} is now active.`,
      type: 'order',
      link: `/dashboard/orders/${newOrder.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true, order: newOrder };
  };

  // ----------------------------------------------------
  // ORDER PROGRESSION & REVIEWS
  // ----------------------------------------------------
  const getOrderById = (orderId: string): Order | undefined => {
    const ord = orders.find((o) => o.id === orderId);
    if (!ord) return undefined;
    const buyer = profiles.find((p) => p.id === ord.buyer_id);
    const freelancer = profiles.find((p) => p.id === ord.freelancer_id);
    const review = reviews.find((r) => r.order_id === ord.id);
    return { ...ord, buyer, freelancer, review };
  };

  const submitOrderWork = async (
    orderId: string,
    deliveryNote: string,
    attachments: string[]
  ): Promise<{ success: boolean; error?: string }> => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    if (!currentUser || order.freelancer_id !== currentUser.id) {
      return { success: false, error: 'Only the assigned freelancer can submit work.' };
    }

    const updated: Order = {
      ...order,
      status: 'submitted',
      delivery_note: deliveryNote,
      delivery_attachments: attachments,
      delivered_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

    // Activity
    const act: OrderActivity = {
      id: `act-${Date.now()}`,
      order_id: order.id,
      actor_id: currentUser.id,
      actor_name: currentUser.full_name,
      action: 'work_submitted',
      message: `Freelancer submitted completed work: "${deliveryNote}"`,
      attachments,
      created_at: new Date().toISOString(),
    };
    setOrderActivities((prev) => [act, ...prev]);

    // Notify buyer
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: order.buyer_id,
      title: 'Work Submitted for Review',
      message: `${currentUser.full_name} submitted work for order ${order.order_number}. Please review and approve.`,
      type: 'order',
      link: `/dashboard/orders/${order.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true };
  };

  const requestOrderRevision = async (
    orderId: string,
    revisionNote: string
  ): Promise<{ success: boolean; error?: string }> => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    if (!currentUser || order.buyer_id !== currentUser.id) {
      return { success: false, error: 'Only the buyer can request a revision.' };
    }

    const updated: Order = {
      ...order,
      status: 'revision_requested',
      revisions_used: order.revisions_used + 1,
      updated_at: new Date().toISOString(),
    };

    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

    const act: OrderActivity = {
      id: `act-${Date.now()}`,
      order_id: order.id,
      actor_id: currentUser.id,
      actor_name: currentUser.full_name,
      action: 'revision_requested',
      message: `Buyer requested revisions: "${revisionNote}"`,
      attachments: [],
      created_at: new Date().toISOString(),
    };
    setOrderActivities((prev) => [act, ...prev]);

    // Notify freelancer
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: order.freelancer_id,
      title: 'Revision Requested',
      message: `${currentUser.full_name} requested a revision on order ${order.order_number}.`,
      type: 'order',
      link: `/dashboard/orders/${order.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true };
  };

  const approveOrderCompletion = async (
    orderId: string
  ): Promise<{ success: boolean; error?: string }> => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return { success: false, error: 'Order not found' };

    if (!currentUser || order.buyer_id !== currentUser.id) {
      return { success: false, error: 'Only the buyer can approve final delivery.' };
    }

    const updated: Order = {
      ...order,
      status: 'completed',
      completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));

    // Increment completed_orders_count on freelancer profile
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === order.freelancer_id
          ? { ...p, completed_orders_count: p.completed_orders_count + 1 }
          : p
      )
    );

    const act: OrderActivity = {
      id: `act-${Date.now()}`,
      order_id: order.id,
      actor_id: currentUser.id,
      actor_name: currentUser.full_name,
      action: 'completed',
      message: `Buyer approved completed delivery. Order marked as completed!`,
      attachments: [],
      created_at: new Date().toISOString(),
    };
    setOrderActivities((prev) => [act, ...prev]);

    // Notify freelancer
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: order.freelancer_id,
      title: 'Order Completed! 🎉',
      message: `${currentUser.full_name} approved your delivery for order ${order.order_number}!`,
      type: 'order',
      link: `/dashboard/orders/${order.id}`,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);

    return { success: true };
  };

  const createReview = async (reviewData: {
    order_id: string;
    freelancer_id: string;
    gig_id?: string;
    quality_rating: number;
    communication_rating: number;
    timeliness_rating: number;
    comment: string;
  }): Promise<{ success: boolean; error?: string }> => {
    if (!currentUser) return { success: false, error: 'Auth required' };

    const order = orders.find((o) => o.id === reviewData.order_id);
    if (!order) return { success: false, error: 'Order not found' };

    if (order.buyer_id !== currentUser.id) {
      return { success: false, error: 'Only the buyer can review this completed order.' };
    }

    if (order.status !== 'completed') {
      return { success: false, error: 'Only completed orders can be reviewed.' };
    }

    const existing = reviews.find((r) => r.order_id === reviewData.order_id);
    if (existing) {
      return { success: false, error: 'You have already submitted a review for this order.' };
    }

    const overall = parseFloat(
      (
        (reviewData.quality_rating + reviewData.communication_rating + reviewData.timeliness_rating) /
        3
      ).toFixed(2)
    );

    const newRev: Review = {
      id: `rev-${Date.now()}`,
      order_id: reviewData.order_id,
      reviewer_id: currentUser.id,
      freelancer_id: reviewData.freelancer_id,
      gig_id: reviewData.gig_id,
      quality_rating: reviewData.quality_rating,
      communication_rating: reviewData.communication_rating,
      timeliness_rating: reviewData.timeliness_rating,
      overall_rating: overall,
      comment: reviewData.comment,
      created_at: new Date().toISOString(),
      reviewer: currentUser,
    };

    setReviews((prev) => [newRev, ...prev]);

    // Recalculate freelancer average rating & review count
    const freelancerReviews = [...reviews.filter((r) => r.freelancer_id === reviewData.freelancer_id), newRev];
    const avg =
      freelancerReviews.reduce((sum, r) => sum + r.overall_rating, 0) / freelancerReviews.length;

    setProfiles((prev) =>
      prev.map((p) =>
        p.id === reviewData.freelancer_id
          ? {
              ...p,
              rating: parseFloat(avg.toFixed(2)),
              review_count: freelancerReviews.length,
            }
          : p
      )
    );

    return { success: true };
  };

  // ----------------------------------------------------
  // STUDENT VERIFICATION (METHODS 1 & 2)
  // ----------------------------------------------------
  const verifyUniversityEmail = async (
    email: string,
    code: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) return { success: false, message: 'Authentication required' };

    // Validate university domain
    const ui = universities.find((u) => u.code === 'UI');
    const isDomainValid = ui?.email_domains.some((dom) => email.endsWith(dom));

    if (!isDomainValid) {
      return {
        success: false,
        message: 'Email domain not supported. Please use your official university email (e.g. @stu.ui.edu.ng or @ui.edu.ng).',
      };
    }

    if (code !== '123456') {
      return {
        success: false,
        message: 'Invalid verification code. Enter the 6-digit code sent to your student email (Use test code: 123456).',
      };
    }

    // Update user profile authoritative verification status
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === currentUser.id
          ? {
              ...p,
              verification_status: 'verified',
              verified_at: new Date().toISOString(),
              university_name: 'University of Ibadan',
            }
          : p
      )
    );

    setCurrentUser((prev) =>
      prev
        ? {
            ...prev,
            verification_status: 'verified',
            verified_at: new Date().toISOString(),
            university_name: 'University of Ibadan',
          }
        : null
    );

    const newReq: VerificationRequest = {
      id: `vr-${Date.now()}`,
      user_id: currentUser.id,
      verification_type: 'university_email',
      university_email: email,
      email_verified_at: new Date().toISOString(),
      status: 'verified',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setVerifications((prev) => [newReq, ...prev]);

    return { success: true, message: 'Student status verified successfully!' };
  };

  const submitManualEvidence = async (
    evidenceType: string,
    docUrl: string,
    notes: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!currentUser) return { success: false, message: 'Authentication required' };

    const newReq: VerificationRequest = {
      id: `vr-${Date.now()}`,
      user_id: currentUser.id,
      verification_type: 'manual_evidence',
      evidence_document_type: evidenceType,
      evidence_document_url: docUrl,
      evidence_notes: notes,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      user_full_name: currentUser.full_name,
      user_email: currentUser.email,
      user_university: currentUser.university_name || 'University of Ibadan',
    };

    setVerifications((prev) => [newReq, ...prev]);

    // Update status to pending
    setProfiles((prev) =>
      prev.map((p) => (p.id === currentUser.id ? { ...p, verification_status: 'pending' } : p))
    );
    setCurrentUser((prev) => (prev ? { ...prev, verification_status: 'pending' } : null));

    return {
      success: true,
      message: 'Student documents submitted for review. An administrator will verify your credentials shortly.',
    };
  };

  const adminReviewVerification = async (
    requestId: string,
    status: 'verified' | 'rejected',
    reason?: string
  ) => {
    const req = verifications.find((v) => v.id === requestId);
    if (!req) return;

    setVerifications((prev) =>
      prev.map((v) =>
        v.id === requestId
          ? {
              ...v,
              status,
              rejection_reason: reason,
              reviewed_at: new Date().toISOString(),
              reviewed_by: currentUser?.id,
            }
          : v
      )
    );

    // Update target profile
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === req.user_id
          ? {
              ...p,
              verification_status: status,
              verified_at: status === 'verified' ? new Date().toISOString() : p.verified_at,
            }
          : p
      )
    );

    // Notify user
    const notif: Notification = {
      id: `notif-${Date.now()}`,
      user_id: req.user_id,
      title: status === 'verified' ? 'Student Verification Approved! 🎓' : 'Verification Update',
      message:
        status === 'verified'
          ? 'Your student credentials have been approved. You now hold the purple verified student badge!'
          : `Your verification submission was not approved: ${reason || 'Incomplete documentation'}. You may submit updated evidence.`,
      type: 'verification',
      link: '/verify',
      is_read: false,
      created_at: new Date().toISOString(),
    };
    setNotifications((prev) => [notif, ...prev]);
  };

  // ----------------------------------------------------
  // NOTIFICATIONS
  // ----------------------------------------------------
  const totalUnreadNotifications = notifications.filter(
    (n) => n.user_id === currentUser?.id && !n.is_read
  ).length;

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
  };

  // ----------------------------------------------------
  // ADMIN CONTROLS
  // ----------------------------------------------------
  const adminModerateGig = async (gigId: string, status: GigStatus, reason?: string) => {
    setGigs((prev) =>
      prev.map((g) => (g.id === gigId ? { ...g, status, rejection_reason: reason } : g))
    );
  };

  const adminModerateProject = async (projectId: string, status: any) => {
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, status } : p)));
  };

  const adminSuspendUser = async (userId: string, isSuspended: boolean) => {
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === userId
          ? { ...p, verification_status: isSuspended ? 'suspended' : 'unverified' }
          : p
      )
    );
  };

  const submitReport = async (reportData: Partial<Report>): Promise<{ success: boolean }> => {
    if (!currentUser) return { success: false };
    const newRep: Report = {
      id: `rep-${Date.now()}`,
      reporter_id: currentUser.id,
      reported_user_id: reportData.reported_user_id,
      gig_id: reportData.gig_id,
      project_id: reportData.project_id,
      order_id: reportData.order_id,
      reason: reportData.reason || '',
      details: reportData.details,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    setReports((prev) => [newRep, ...prev]);
    return { success: true };
  };

  return (
    <MarketplaceContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        switchUser,
        logout,
        updateProfile,
        allUsers: profiles,
        universities,
        categories,
        gigs,
        getUserGigCount,
        canCreateGig,
        createGig,
        updateGig,
        deleteGig,
        getGigById,
        projects,
        proposals,
        createProject,
        submitProposal,
        acceptProposal,
        conversations,
        messages,
        totalUnreadMessages,
        getConversationUnreadCount,
        sendMessage,
        markConversationAsRead,
        getOrCreateConversation,
        customOffers,
        sendCustomOffer,
        respondToOffer,
        orders,
        orderActivities,
        getOrderById,
        submitOrderWork,
        requestOrderRevision,
        approveOrderCompletion,
        reviews,
        createReview,
        verifications,
        verifyUniversityEmail,
        submitManualEvidence,
        adminReviewVerification,
        notifications,
        totalUnreadNotifications,
        markNotificationAsRead,
        adminModerateGig,
        adminModerateProject,
        adminSuspendUser,
        reports,
        submitReport,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
}

export function useMarketplace() {
  const context = useContext(MarketplaceContext);
  if (!context) {
    throw new Error('useMarketplace must be used within a MarketplaceProvider');
  }
  return context;
}