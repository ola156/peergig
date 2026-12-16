import React from 'react';
import Link from 'next/link';
import { Calendar, Users, ArrowRight } from 'lucide-react';
import { Project } from '@/lib/types';
import { formatPrice, formatRelativeTime } from '@/lib/utils';
import { VerifiedBadge } from '@/components/ui/VerifiedBadge';
import { Button } from '@/components/ui/Button';

export function ProjectCard({ project }: { project: Project }) {
  const client = project.client;

  return (
    <div className="bg-white rounded-2xl border border-[#E8E5F3] p-5 hover:shadow-card-hover hover:border-[#6425E8]/40 transition-all flex flex-col justify-between">
      <div>
        {/* Top Badges & Time */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="px-3 py-1 rounded-full bg-[#F0EAFF] text-xs font-semibold text-[#6425E8]">
            {project.category_name || 'Project'}
          </span>
          <span className="text-xs text-[#74738A]">
            Posted {formatRelativeTime(project.created_at)}
          </span>
        </div>

        {/* Project Title */}
        <Link href={`/project/${project.id}`}>
          <h3 className="text-base font-bold text-[#11112B] hover:text-[#6425E8] transition-colors line-clamp-2 mb-2">
            {project.title}
          </h3>
        </Link>

        {/* Description snippet */}
        <p className="text-xs text-[#74738A] line-clamp-3 mb-4 leading-relaxed">
          {project.description}
        </p>

        {/* Skills */}
        {project.required_skills && project.required_skills.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-4">
            {project.required_skills.map((skill, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#F8F7FC] text-[11px] font-medium text-[#11112B] border border-[#E8E5F3]"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div>
        {/* Client & Proposals count */}
        <div className="pt-4 border-t border-[#F0EAFF] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="text-xs">
              <span className="text-[10px] text-[#74738A] block">Budget</span>
              <span className="font-bold text-[#11112B]">
                {formatPrice(project.min_budget)} – {formatPrice(project.max_budget)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-[#74738A]">
              <Users size={14} />
              <span>{project.proposal_count} proposals</span>
            </div>
            <Link href={`/project/${project.id}`}>
              <Button size="sm" variant="secondary">
                View & Apply
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
