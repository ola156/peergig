'use client';

import React, { useState } from 'react';
import { Plus, Trash2, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { useMarketplace } from '@/lib/store/marketplace-store';
import { PortfolioItem } from '@/lib/types';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';

export default function PortfolioManagementPage() {
  const { currentUser } = useMarketplace();
  const [items, setItems] = useState<PortfolioItem[]>([
    {
      id: 'port-1',
      user_id: currentUser?.id || '',
      title: 'Ibadan Tech Club Brand Identity',
      description: 'Full brand guidelines, vector logos, and social media flyers designed for campus tech society.',
      images: ['https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&q=80&w=800'],
      external_url: 'https://behance.net',
      skills: ['Figma', 'Branding', 'Vector Design'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
    {
      id: 'port-2',
      user_id: currentUser?.id || '',
      title: 'Peer Learning Mobile App Wireframes',
      description: 'High-fidelity mobile UX prototype for university study group scheduling.',
      images: ['https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&q=80&w=800'],
      external_url: 'https://figma.com',
      skills: ['UI/UX', 'Mobile App', 'Prototyping'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    },
  ]);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=800'
  );
  const [externalUrl, setExternalUrl] = useState('');

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;

    const newItem: PortfolioItem = {
      id: `port-${Date.now()}`,
      user_id: currentUser?.id || '',
      title,
      description,
      images: [imageUrl],
      external_url: externalUrl || null,
      skills: ['Student Project'],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    setItems([newItem, ...items]);
    setIsModalOpen(false);
    setTitle('');
    setDescription('');
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this portfolio showcase item?')) {
      setItems(items.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#11112B]">Manage Portfolio</h1>
          <p className="text-xs sm:text-sm text-[#74738A] mt-1">
            Showcase your best academic and client work on your public profile.
          </p>
        </div>

        <Button
          size="md"
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="shadow-brand text-xs font-bold self-start sm:self-auto"
        >
          <Plus size={16} /> Add Portfolio Project
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-3xl border border-[#E8E5F3] overflow-hidden shadow-card flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[16/10] bg-[#F0EAFF] overflow-hidden">
                <img src={item.images[0]} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-5 space-y-2">
                <h3 className="font-bold text-sm text-[#11112B]">{item.title}</h3>
                <p className="text-xs text-[#74738A] line-clamp-3 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>

            <div className="p-5 pt-0 flex items-center justify-between">
              {item.external_url ? (
                <a
                  href={item.external_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#6425E8] hover:underline"
                >
                  <ExternalLink size={12} /> View Project Link
                </a>
              ) : (
                <span />
              )}
              <Button size="sm" variant="danger" onClick={() => handleDelete(item.id)}>
                <Trash2 size={14} />
              </Button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add Portfolio Project"
        description="Share projects you have worked on to impress potential clients."
      >
        <form onSubmit={handleAddItem} className="space-y-4 text-xs">
          <Input
            label="Project Title"
            placeholder="e.g. Campus Event Brand Identity & Flyers"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
              Project Description
            </label>
            <textarea
              rows={3}
              className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              placeholder="What tools did you use and what was the outcome?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <Input
            label="Image Showcase URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            required
          />

          <Input
            label="External URL (GitHub, Figma, Live Link)"
            placeholder="https://..."
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
