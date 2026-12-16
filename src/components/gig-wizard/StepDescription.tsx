'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface StepDescriptionProps {
  data: any;
  onChange: (fields: any) => void;
}

export function StepDescription({ data, onChange }: StepDescriptionProps) {
  const [faqs, setFaqs] = useState<{ question: string; answer: string }[]>(data.faqs || []);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');

  const handleAddFaq = () => {
    if (!newQuestion.trim() || !newAnswer.trim()) return;
    const updated = [...faqs, { question: newQuestion.trim(), answer: newAnswer.trim() }];
    setFaqs(updated);
    onChange({ faqs: updated });
    setNewQuestion('');
    setNewAnswer('');
  };

  const handleRemoveFaq = (index: number) => {
    const updated = faqs.filter((_, idx) => idx !== index);
    setFaqs(updated);
    onChange({ faqs: updated });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Description & FAQs</h3>
        <p className="text-xs text-[#74738A]">
          Describe what makes your service exceptional and address common client questions.
        </p>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-[#11112B] uppercase tracking-wider mb-1.5">
          Detailed Description <span className="text-rose-500">*</span>
        </label>
        <textarea
          rows={7}
          className="w-full px-4 py-3 rounded-xl border border-[#E8E5F3] bg-white text-sm text-[#11112B] leading-relaxed focus:outline-none focus:border-[#6425E8] focus:ring-2 focus:ring-[#6425E8]/10"
          placeholder="Briefly introduce your skills, your university background, and what clients will receive..."
          value={data.description || ''}
          onChange={(e) => onChange({ description: e.target.value })}
          required
        />
        <p className="mt-1 text-xs text-[#74738A]">
          Tip: Be clear about your turnaround time, file formats, and experience. Minimum 100 characters.
        </p>
      </div>

      {/* Frequently Asked Questions */}
      <div className="pt-4 border-t border-[#E8E5F3]">
        <h4 className="text-sm font-bold text-[#11112B] mb-2">Frequently Asked Questions (FAQs)</h4>

        {/* Existing FAQs */}
        <div className="space-y-3 mb-4">
          {faqs.map((faq, idx) => (
            <div key={idx} className="p-3.5 rounded-xl bg-[#FAF8FE] border border-[#E8E5F3] flex justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-[#11112B] mb-1">Q: {faq.question}</p>
                <p className="text-xs text-[#74738A]">A: {faq.answer}</p>
              </div>
              <button
                type="button"
                onClick={() => handleRemoveFaq(idx)}
                className="text-[#74738A] hover:text-rose-600 transition-colors self-start"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* Add New FAQ */}
        <div className="p-4 rounded-xl border border-dashed border-[#C4B5FD] bg-[#F8F7FC] space-y-3">
          <input
            type="text"
            className="w-full px-3 py-2 rounded-lg border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            placeholder="Question: What do I need before ordering?"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
          />
          <textarea
            rows={2}
            className="w-full px-3 py-2 rounded-lg border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            placeholder="Answer: Please provide your project brief, preferred colors, and any reference designs."
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
          />
          <Button type="button" size="sm" variant="secondary" onClick={handleAddFaq}>
            <Plus size={14} /> Add FAQ
          </Button>
        </div>
      </div>
    </div>
  );
}
