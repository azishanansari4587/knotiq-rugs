import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { db } from '@/lib/db';
import ProjectCard from '../ProjectCard';

const Projects = async () => {
  // 1. Fetch Projects
  const projects = await db.project.findMany({
    take: 3,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      subtitle: true, // DB field name check kr lena
      slug: true,
      coverImage: true,
      colorTheme: true, // Example: "#1e3a8a" (Dark Blue) or "#0f172a"
    }
  });

  if (!projects?.length) return null;

  return (
    <section className="py-18">
      <div className="max-w-[1400px] mx-auto px-6 lg:px-12">

        {/* Header Section */}
        <div className="mb-16">
          <h2 className="text-3xl md:text-5xl font-serif text-stone-900 mb-6">
            Splendid Carpet Projects
          </h2>
          <p className="text-stone-600 font-light text-lg max-w-2xl leading-relaxed">
            Explore how top interior designers use Splendid Rugs for their most meaningful projects.
          </p>
        </div>

        {/* Grid Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-16">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 px-10 py-4 bg-stone-900 text-white text-xs font-bold tracking-[0.2em] uppercase hover:bg-stone-700 transition-all duration-300 rounded-full"
          >
            All Case Studies
          </Link>
        </div>

      </div>
    </section>
  );
};

export default Projects;