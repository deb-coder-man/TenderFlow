import Link from 'next/link'
import { Mail, Globe, MapPin, Award, Briefcase } from 'lucide-react'

interface VendorCardProps {
  id: string
  name: string
  email: string
  country: string | null
  website: string | null
  categoryTags: string[]
  certifications: string[]
  yearsInBusiness: number | null
}

export function VendorCard({
  id,
  name,
  email,
  country,
  website,
  categoryTags,
  certifications,
  yearsInBusiness,
}: VendorCardProps) {
  // Derive initials for avatar
  const initials = name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase()

  return (
    <Link
      href={`/vendors/${id}`}
      className="group flex flex-col gap-4 bg-white rounded-xl border border-slate-200 p-5 hover:border-primary-300 hover:shadow-md transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500/40"
      aria-label={`View vendor: ${name}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded-xl bg-primary-500/10 border border-primary-500/15 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-500/20 transition-colors">
          <span className="text-sm font-bold text-primary-600">{initials}</span>
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 truncate group-hover:text-primary-700 transition-colors">
            {name}
          </h3>
          <a
            href={`mailto:${email}`}
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-primary-500 transition-colors mt-0.5"
            aria-label={`Email ${name}`}
          >
            <Mail size={11} aria-hidden="true" />
            <span className="truncate max-w-[160px]">{email}</span>
          </a>
        </div>
      </div>

      {/* Category tags */}
      {categoryTags.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Category tags">
          {categoryTags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full font-medium"
            >
              {tag}
            </span>
          ))}
          {categoryTags.length > 3 && (
            <span className="px-2 py-0.5 bg-slate-100 text-slate-400 text-xs rounded-full">
              +{categoryTags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Certification badges */}
      {certifications.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Certifications">
          {certifications.slice(0, 2).map((cert) => (
            <span
              key={cert}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200 text-xs rounded-full font-medium"
            >
              <Award size={10} aria-hidden="true" />
              {cert}
            </span>
          ))}
          {certifications.length > 2 && (
            <span className="px-2 py-0.5 bg-amber-50 text-amber-500 text-xs rounded-full border border-amber-200">
              +{certifications.length - 2}
            </span>
          )}
        </div>
      )}

      {/* Footer meta */}
      <div className="flex items-center gap-4 pt-3 border-t border-slate-100 flex-wrap">
        {country && (
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <MapPin size={11} aria-hidden="true" />
            {country}
          </span>
        )}
        {yearsInBusiness !== null && yearsInBusiness !== undefined && (
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Briefcase size={11} aria-hidden="true" />
            {yearsInBusiness}yr{yearsInBusiness !== 1 ? 's' : ''}
          </span>
        )}
        {website && (
          <a
            href={website.startsWith('http') ? website : `https://${website}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center gap-1 text-xs text-primary-500 hover:text-primary-hover transition-colors ml-auto"
            aria-label={`Visit ${name}'s website`}
          >
            <Globe size={11} aria-hidden="true" />
            Website
          </a>
        )}
      </div>
    </Link>
  )
}
