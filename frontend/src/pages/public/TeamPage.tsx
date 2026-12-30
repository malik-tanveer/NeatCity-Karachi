import { Link } from 'react-router-dom';
import { ArrowRight, Github, GraduationCap, Linkedin, MapPin } from 'lucide-react';
import { PublicCtaBand, PublicLayout, PublicPageHero } from '../../components/PublicLayout';
import { DEVELOPERS } from '../../lib/domain';
import { motion } from 'framer-motion';
import { DeveloperAvatar } from '../../components/DeveloperAvatar';

export function TeamPage() {
  return (
    <PublicLayout>
      <PublicPageHero
        eyebrow="Student Developers · Karachi, Pakistan"
        title="Meet the developers behind"
        highlight="NeatCity."
        description="NeatCity is developed by a student team exploring how software, data, and AI-assisted tools can support civic waste reporting and field coordination."
      />

      <section className="py-14">
        <div className="nc-container space-y-12">
          <div className="grid gap-6 md:grid-cols-2">
            {DEVELOPERS.map((dev, index) => (
              <motion.article key={dev.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.45, delay: index * 0.08 }} whileHover={{ y: -5, rotateX: -1, rotateY: 1 }} className="nc-card flex flex-col p-8">
                <div className="flex items-start justify-between gap-4">
                  <DeveloperAvatar name={dev.name} initials={dev.initials} src={'avatar' in dev ? dev.avatar : undefined} large />
                </div>
                <h2 className="mt-5 font-display text-2xl font-extrabold text-navy-900">{dev.name}</h2>
                <p className="mt-1 text-sm font-semibold text-emerald-700">{dev.role}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{dev.bio}</p>

                <div className="mt-6 grid gap-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-emerald-600" />
                    <span>Saylani Mass IT Training (SMIT)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-civic-600" />
                    <span>Karachi, Pakistan</span>
                  </div>
                </div>
              <div className="mt-6 flex items-center gap-3">
                <div className="mt-6">
                  {dev.github ? (
                    <a
                      href={dev.github}
                      target="_blank"
                      rel="noreferrer"
                      className="nc-btn-navy inline-flex"
                    >
                      <Github className="h-4 w-4" /> View GitHub <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500">
                      <Github className="h-4 w-4" /> Verified GitHub link pending from developer
                    </div>
                  )}
                </div>
                <div className="mt-6">
                  {dev.linkdin ? (
                    <a
                      href={dev.linkdin}
                      target="_blank"
                      rel="noreferrer"
                      className="nc-btn-navy inline-flex"
                    >
                      <Linkedin className="h-4 w-4" /> View LinkedIn <ArrowRight className="h-4 w-4" />
                    </a>
                  ) : (
                    <div className="inline-flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500">
                      <Linkedin className="h-4 w-4" /> Verified LinkedIn link pending from developer
                    </div>
                  )}
                </div>
                </div>
              </motion.article>
            ))}
          </div>

          <div className="nc-card flex flex-col items-start justify-between gap-6 p-8 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-navy-900">NeatCity Student Project</h3>
                <p className="mt-1 max-w-2xl text-sm text-slate-600">
                  The project combines citizen reporting, district coordination, staff task management, AI-assisted waste identification, and evidence-based review in one application.
                </p>
              </div>
            </div>
            <Link to="/contact" className="nc-btn-outline shrink-0">
              Contact the Team
            </Link>
          </div>
        </div>
      </section>

      <PublicCtaBand />
    </PublicLayout>
  );
}
