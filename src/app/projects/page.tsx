'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search, PlusCircle, Filter } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { ProjectCard } from '@/components/marketplace/ProjectCard';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

export default function ProjectsPage() {
  const { projects, categories, createProject, currentUser } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);

  // Form states for posting a project
  const [title, setTitle] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [description, setDescription] = useState('');
  const [minBudget, setMinBudget] = useState<number>(15000);
  const [maxBudget, setMaxBudget] = useState<number>(40000);
  const [deadlineDays, setDeadlineDays] = useState<number>(7);
  const [skillsInput, setSkillsInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredProjects = projects.filter((p) => {
    if (p.status === 'completed' || p.status === 'cancelled') return false;

    if (selectedCategory && p.category_id !== selectedCategory) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchesTitle = p.title.toLowerCase().includes(q);
      const matchesDesc = p.description.toLowerCase().includes(q);
      const matchesSkills = p.required_skills?.some((s) => s.toLowerCase().includes(q));
      if (!matchesTitle && !matchesDesc && !matchesSkills) return false;
    }

    return true;
  });

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    setIsSubmitting(true);

    try {
      const skills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await createProject({
        title,
        category_id: categoryId,
        description,
        min_budget: minBudget,
        max_budget: maxBudget,
        deadline: new Date(Date.now() + 86400000 * deadlineDays).toISOString(),
        required_skills: skills,
      });

      setIsPostModalOpen(false);
      setTitle('');
      setDescription('');
      setSkillsInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title & Post Project CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">Browse Campus Projects</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Apply to open job postings from businesses, researchers, and campus organizations.
          </p>
        </div>

        <Button
          size="md"
          variant="primary"
          onClick={() => {
            if (!currentUser) {
              window.location.href = '/login';
            } else {
              setIsPostModalOpen(true);
            }
          }}
          className="shadow-brand text-xs font-bold self-start sm:self-auto"
        >
          <PlusCircle size={16} /> Post a Project
        </Button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E8E5F3] shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3.5 top-3 text-[#74738A]" size={18} />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E8E5F3] bg-[#F8F7FC] text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8] focus:bg-white transition-all"
            placeholder="Search projects by keyword, tech, or skill..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end text-xs">
          <select
            className="px-3 py-2 rounded-xl border border-[#E8E5F3] bg-white text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#E8E5F3] shadow-card">
          <p className="text-base font-bold text-[#11112B] mb-2">No open projects found</p>
          <p className="text-xs text-[#74738A] max-w-sm mx-auto mb-6">
            Be the first client to publish a project and receive proposals from top students.
          </p>
          <Button size="sm" variant="primary" onClick={() => setIsPostModalOpen(true)}>
            Post a Project Now
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}

      {/* Post Project Modal */}
      <Modal
        isOpen={isPostModalOpen}
        onClose={() => setIsPostModalOpen(false)}
        title="Post a New Campus Project"
        description="Share your requirements to receive competitive proposals from student freelancers."
        maxWidth="lg"
      >
        <form onSubmit={handleCreateProject} className="space-y-4 text-xs">
          <Input
            label="Project Title"
            placeholder="e.g. Build an interactive medical survey landing page in React"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Category
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              <option value="">Select a Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Project Description & Requirements
            </label>
            <textarea
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="Explain the scope, target deliverables, and any deadlines..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Minimum Budget (₦)"
              type="number"
              min={1000}
              step={1000}
              value={minBudget}
              onChange={(e) => setMinBudget(Number(e.target.value))}
              required
            />
            <Input
              label="Maximum Budget (₦)"
              type="number"
              min={1000}
              step={1000}
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Required Skills (comma separated)"
              placeholder="React, Tailwind, Figma, Next.js"
              value={skillsInput}
              onChange={(e) => setSkillsInput(e.target.value)}
            />
            <Input
              label="Deadline (Days from now)"
              type="number"
              min={1}
              max={60}
              value={deadlineDays}
              onChange={(e) => setDeadlineDays(Number(e.target.value))}
              required
            />
          </div>

          <div className="p-3 bg-[#FAF8FE] border border-[#E8E5F3] rounded-xl text-[11px] text-[#74738A] leading-relaxed">
            <strong className="text-[#6425E8]">PeerGig Payment Policy:</strong> PeerGig does not receive, hold, or escrow funds. You and your chosen freelancer arrange direct payment upon approved completion.
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsPostModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" isLoading={isSubmitting}>
              Publish Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
