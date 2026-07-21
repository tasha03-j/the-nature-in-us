/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Heart, Compass, Eye, ShieldCheck, Flower, Instagram } from 'lucide-react';

import { SiteSettings } from '../types';

interface AboutTabProps {
  siteSettings?: SiteSettings;
}

export default function AboutTab({ siteSettings = {} }: AboutTabProps) {
  const curiosities = [
    {
      icon: <Compass size={18} className="text-terracotta-dark" />,
      title: "Tropical Dry Evergreen Reforestation",
      desc: "How can we help restore India's most endangered forest ecosystem, which has been reduced to less than 1% of its original cover?"
    },
    {
      icon: <Flower size={18} className="text-sage-dark" />,
      title: "Soil Biology & Microclimate Restoration",
      desc: "Understanding the soil food web, water absorption swales, and how creating lush shade can lower local temperatures by up to 5 degrees."
    },
    {
      icon: <Eye size={18} className="text-terracotta-dark" />,
      title: "Practices of Stillness & Mauna",
      desc: "How structured silence, hands-in-soil physical labor, and waking with the solar cycles affects our inner peace and focus."
    },
    {
      icon: <ShieldCheck size={18} className="text-sage-dark" />,
      title: "Gift Economies & Mutual Aid",
      desc: "Exploring communities where work and food are shared freely, replacing transaction-based values with voluntary reciprocity."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-16 md:space-y-24 pb-16">
      {/* Top Section - Story & Portrait Layout */}
      <section className="grid md:grid-cols-12 gap-8 md:gap-12 items-center">
        {/* Story Text */}
        <div className="md:col-span-7 space-y-6">
          <div className="space-y-2">
            <span className="font-mono text-xs uppercase tracking-widest text-sage-dark font-medium">My Story</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-earth-dark">
              {siteSettings.aboutStoryTitle || "Why I'm here, and what I'm seeking."}
            </h2>
          </div>

          <div className="font-sans text-base leading-relaxed text-sage-dark/90 space-y-4 font-light">
            {(siteSettings.aboutStoryText
              ? siteSettings.aboutStoryText.split('\n\n').map(p => p.trim()).filter(Boolean)
              : [
                  "I am a recent graduate, having finished my final exams just two months ago. Like many of us at this transition, I found myself pausing to figure out what to make best of life, how to align with my true purpose, and how to navigate the meaning of it all.",
                  "I created this website to write down my honest thoughts and share them with fellow youth—documenting how life really gets, how we search for meaning, and how we can grow together.",
                  "In just a few days, I will be traveling to Sadhana Forest to volunteer, learn, and restart. I am seeking to gain knowledge, find answers, and honestly find myself in the stillness of nature and community. This space will house my raw notes and reflections as I embark on this journey.",
                  "This website is not a resume. It is my thinking space—where I document my attempts to live a healthier, wiser, and more regenerative life closer to nature."
                ]
            ).map((paragraph, index) => (
              <p key={index} dangerouslySetInnerHTML={{ __html: paragraph }} />
            ))}

            <div className="pt-2">
              <a 
                href={siteSettings.aboutInstagramUrl || "https://instagram.com/ashowcow"} 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2 bg-gradient-to-r from-terracotta-light to-earth-sand border border-earth-beige/80 hover:border-terracotta-medium/40 transition-all duration-300 rounded-xl text-xs sm:text-sm font-sans font-medium text-earth-dark group shadow-sm"
              >
                <Instagram size={15} className="text-terracotta-medium group-hover:scale-110 transition-transform duration-300" />
                <span>Follow the journey on Instagram</span>
                <span className="font-mono text-xs text-sage-dark/60 font-normal">{siteSettings.aboutInstagramHandle || "@ashowcow"}</span>
              </a>
            </div>
          </div>
        </div>

        {/* Terracotta/Seedling Growth Image */}
        <div className="md:col-span-5 relative">
          <div className="absolute inset-0 bg-terracotta-medium rounded-2xl transform rotate-3 scale-98 opacity-10 pointer-events-none" />
          <div className="relative rounded-2xl overflow-hidden border border-earth-beige shadow-sm bg-white p-3">
            <img
              src={siteSettings.aboutImageUrl || "/src/assets/images/organic_growth_1784533321116.jpg"}
              alt="Seedling sprouting in a terracotta pot representing quiet and authentic growth"
              referrerPolicy="no-referrer"
              className="w-full h-auto rounded-xl object-cover"
            />
            <div className="p-4 text-center">
              <p className="font-serif italic text-xs text-sage-dark/80">
                {siteSettings.aboutImageQuote || '"To grow, we must first sink roots deep into the silent clay."'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Footsteps & Chapters */}
      <section className="space-y-8 border-t border-earth-beige/60 pt-16">
        <div className="space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-terracotta-dark font-medium">Pathways</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium text-earth-dark">Recent Footsteps & Chapters</h3>
          <p className="font-sans text-sm text-sage-dark/70 font-light max-w-2xl">
            A look back at the intentional choices, solo journeys, and immersive learning chapters that have brought me here.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Card 1: Rishikesh */}
          <div className="bg-white p-6 rounded-2xl border border-earth-beige/80 hover:border-sage-medium/30 transition-all duration-300 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-terracotta-light text-terracotta-dark font-mono text-[11px] font-semibold">
                2025 • Rishikesh
              </span>
              <h4 className="font-serif text-lg font-semibold text-earth-dark leading-tight">Solo Yoga Expedition</h4>
              <p className="font-sans text-xs sm:text-sm text-sage-dark/80 leading-relaxed font-light">
                Embarking on my very first solo journey for a month to Rishikesh. Immersed myself in study, practice, and quiet reflection, completing an intensive <strong>200-hour Yoga Teacher Certification</strong>.
              </p>
            </div>
          </div>

          {/* Card 2: Jeev Jantu */}
          <div className="bg-white p-6 rounded-2xl border border-earth-beige/80 hover:border-sage-medium/30 transition-all duration-300 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-sage-light text-sage-dark font-mono text-[11px] font-semibold">
                April • Volunteering
              </span>
              <h4 className="font-serif text-lg font-semibold text-earth-dark leading-tight">Jeev Jantu Eco-Learning</h4>
              <p className="font-sans text-xs sm:text-sm text-sage-dark/80 leading-relaxed font-light">
                Spent an immersive week volunteering at Jeev Jantu to learn and participate in natural building materials, mud house construction, hot-composting, and experiencing the true rhythm of community living.
              </p>
            </div>
          </div>

          {/* Card 3: Sadhana Forest */}
          <div className="bg-white p-6 rounded-2xl border border-earth-beige/80 hover:border-sage-medium/30 transition-all duration-300 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <span className="inline-block px-2.5 py-0.5 rounded-md bg-earth-beige text-earth-dark/70 font-mono text-[11px] font-semibold">
                Upcoming • Sadhana Forest
              </span>
              <h4 className="font-serif text-lg font-semibold text-earth-dark leading-tight">Seeking & Reforestation</h4>
              <p className="font-sans text-xs sm:text-sm text-sage-dark/80 leading-relaxed font-light">
                Traveling in just a few days to volunteer and learn. Taking an active pause to restart, sink my hands into clay-soil reforestation, and seek answers in silent community.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Questions - What I'm Curious About */}
      <section className="space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="font-mono text-xs uppercase tracking-widest text-terracotta-dark font-medium">Inquiry</span>
          <h3 className="font-serif text-2xl sm:text-3xl font-medium text-earth-dark">What I'm trying to learn</h3>
          <p className="font-sans text-sm text-sage-dark/70 font-light">
            These are the central questions driving my current journal entries, books, and experiments.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-6 pt-4">
          {curiosities.map((item, idx) => (
            <div
              key={idx}
              className="bg-white p-6 rounded-2xl border border-earth-beige hover:border-sage-medium/30 transition-all duration-300 shadow-sm space-y-3"
            >
              <div className="w-9 h-9 rounded-xl bg-earth-sand flex items-center justify-center border border-earth-beige/50">
                {item.icon}
              </div>
              <h4 className="font-serif text-base font-semibold text-earth-dark">
                {item.title}
              </h4>
              <p className="font-sans text-xs sm:text-sm text-sage-dark/80 leading-relaxed font-light">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Auroville & Forest Living Core Elements */}
      <section className="bg-earth-beige/20 border border-earth-beige/60 rounded-3xl p-8 md:p-12 text-left space-y-8">
        <div className="max-w-2xl space-y-3">
          <span className="font-mono text-xs uppercase tracking-widest text-sage-dark font-medium">Philosophy of Action</span>
          <h3 className="font-serif text-2xl font-medium text-earth-dark">Living the Questions</h3>
          <p className="font-sans text-sm sm:text-base text-sage-dark/90 leading-relaxed font-light">
            I believe that we cannot think our way into a new way of living; we must live our way into a new way of thinking. Here are the core values that ground my writing and observations:
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 pt-2">
          <div className="space-y-2 border-l-2 border-sage-medium pl-4 py-1">
            <h4 className="font-serif text-sm font-bold text-earth-dark">Sadhana (Practice)</h4>
            <p className="font-sans text-xs text-sage-dark/80 leading-relaxed font-light">
              Intentional habit structures. Starting the day in silent labor, practicing active gratitude, and respecting the carrying capacity of our watersheds.
            </p>
          </div>
          <div className="space-y-2 border-l-2 border-terracotta-medium pl-4 py-1">
            <h4 className="font-serif text-sm font-bold text-earth-dark">Auroville (Unity)</h4>
            <p className="font-sans text-xs text-sage-dark/80 leading-relaxed font-light">
              Designing and building human settlements that belong to no single group, but act as a collaborative testing ground for future ecology and social harmony.
            </p>
          </div>
          <div className="space-y-2 border-l-2 border-sage-medium pl-4 py-1">
            <h4 className="font-serif text-sm font-bold text-earth-dark">Active Presence</h4>
            <p className="font-sans text-xs text-sage-dark/80 leading-relaxed font-light">
              Writing from observation rather than abstraction. Describing the shape of leaves, the habits of birds, and the real friction of sustainable living.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
