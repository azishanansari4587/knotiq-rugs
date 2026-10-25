"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

interface Project {
    id: string;
    title: string;
    slug: string;
    subtitle: string; // Designer Name
    coverImage: string;
    colorTheme: string;
    // location: string;
    // year: string;
}

interface ProjectCardProps {
    project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
    return (
        <Link href={`/projects/${project.slug}`} className="group block">
            <div
                className={`
          ${project.colorTheme}
          rounded-lg overflow-hidden shadow-md hover:shadow-xl 
          transition-all duration-500 ease-out
          transform hover:-translate-y-1
        `}
            >
                {/* Cover Image */}
                <div className="relative aspect-4/3 overflow-hidden">
                    <Image
                        src={project.coverImage}
                        alt={project.title}
                        fill
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none"
                    />
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>

                {/* ✅ 3. Content Section (Sits on the Color Theme) */}
        <div className="relative p-8 text-white flex flex-col justify-end">
          
          {/* Decor element (Choti line) */}
          <div className="w-12 h-0.5 bg-white/40 mb-4 group-hover:w-20 group-hover:bg-white transition-all duration-500" />

          {/* Subtitle (Designer Name) */}
          <p className="text-xs font-bold tracking-[0.2em] uppercase opacity-70 mb-2">
            {project.subtitle}
          </p>

          {/* Title */}
          <h3 className="font-serif text-3xl font-medium tracking-tight leading-tight mb-6">
            {project.title}
          </h3>

          {/* View Case Study Button */}
          <div className="flex items-center justify-between border-t border-white/20 pt-4 mt-auto group-hover:border-white/50 transition-colors">
            <span className="text-xs font-bold uppercase tracking-widest opacity-90">
              View Case Study
            </span>
            <span className="bg-white/10 p-2 rounded-full group-hover:bg-white group-hover:text-black transition-all duration-300">
                <ArrowRight className="h-4 w-4 transform group-hover:-rotate-45 transition-transform duration-300" />
            </span>
          </div>
        </div>
            </div>
        </Link>
    );
}
