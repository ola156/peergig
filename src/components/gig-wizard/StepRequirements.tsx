'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface StepRequirementsProps {
  data: any;
  onChange: (fields: any) => void;
}

export function StepRequirements({ data, onChange }: StepRequirementsProps) {
  const [requirements, setRequirements] = useState<any[]>(data.requirements || []);
  const [question, setQuestion] = useState('');
  const [questionType, setQuestionType] = useState<'text' | 'textarea' | 'file'>('text');
  const [isRequired, setIsRequired] = useState(true);

  const handleAddRequirement = () => {
    if (!question.trim()) return;
    const updated = [
      ...requirements,
      {
        question: question.trim(),
        question_type: questionType,
        is_required: isRequired,
        sort_order: requirements.length + 1,
      },
    ];
    setRequirements(updated);
    onChange({ requirements: updated });
    setQuestion('');
  };

  const handleRemove = (index: number) => {
    const updated = requirements.filter((_, idx) => idx !== index);
    setRequirements(updated);
    onChange({ requirements: updated });
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold text-[#11112B]">Client Requirements</h3>
        <p className="text-xs text-[#74738A]">
          Specify instructions or questions clients must provide upon placing an order.
        </p>
      </div>

      {/* Existing questions */}
      <div className="space-y-3">
        {requirements.map((req, idx) => (
          <div
            key={idx}
            className="p-4 rounded-xl bg-white border border-[#E8E5F3] flex items-center justify-between gap-4"
          >
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-[#11112B]">{req.question}</span>
                {req.is_required ? (
                  <span className="text-[10px] font-bold text-rose-500 bg-rose-50 px-2 py-0.5 rounded-full">
                    Required
                  </span>
                ) : (
                  <span className="text-[10px] text-[#74738A] bg-[#F8F7FC] px-2 py-0.5 rounded-full">
                    Optional
                  </span>
                )}
              </div>
              <span className="text-[11px] text-[#74738A] uppercase font-semibold">
                Type: {req.question_type}
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleRemove(idx)}
              className="text-[#74738A] hover:text-rose-600 transition-colors"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Add new requirement */}
      <div className="p-5 rounded-2xl bg-[#FAF8FE] border border-[#E8E5F3] space-y-4">
        <h4 className="text-xs font-bold text-[#11112B] uppercase tracking-wider">
          Add a New Question
        </h4>

        <div>
          <input
            type="text"
            className="w-full px-4 py-2.5 rounded-xl border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
            placeholder="e.g. Please provide your brand name, target audience, and preferred color palette."
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <label className="text-xs font-semibold text-[#11112B]">Answer Format:</label>
            <select
              className="px-3 py-1.5 rounded-lg border border-[#E8E5F3] bg-white text-xs text-[#11112B] focus:outline-none focus:border-[#6425E8]"
              value={questionType}
              onChange={(e) => setQuestionType(e.target.value as any)}
            >
              <option value="text">Short Text</option>
              <option value="textarea">Long Description</option>
              <option value="file">File Attachment</option>
            </select>
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-[#11112B] cursor-pointer">
            <input
              type="checkbox"
              checked={isRequired}
              onChange={(e) => setIsRequired(e.target.checked)}
              className="rounded text-[#6425E8] focus:ring-[#6425E8]"
            />
            Required response
          </label>
        </div>

        <Button type="button" size="sm" variant="secondary" onClick={handleAddRequirement}>
          <Plus size={14} /> Add Question
        </Button>
      </div>
    </div>
  );
}
