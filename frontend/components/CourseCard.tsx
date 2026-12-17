import Link from 'next/link'

type CourseCardData = {
  title: string
  slug: string
  category_name?: string | null
  level?: string | null
  short_description?: string | null
  duration?: number | string | null
  instructor_name?: string | null
}

export default function CourseCard({ c }: { c: CourseCardData }) {
  return (
    <article className="card overflow-hidden">
      <div className="flex h-32 items-center justify-center bg-gradient-to-br from-brand-600 to-indigo-700 text-4xl font-black text-white">
        {c.title?.charAt(0)}
      </div>
      <div className="p-5">
        <div className="text-xs font-semibold text-brand-600">
          {c.category_name || 'Curso'}
          {c.level ? ` · ${c.level}` : ''}
        </div>
        <h3 className="mt-1 text-lg font-bold">{c.title}</h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-600">
          {c.short_description}
        </p>
        <div className="mt-3 text-xs text-slate-500">
          {c.duration ? `${c.duration} h` : ''}
          {c.instructor_name ? ` · ${c.instructor_name}` : ''}
        </div>
        <Link
          href={`/cursos/${c.slug}`}
          className="mt-4 block rounded-lg bg-[#0056d2] py-2.5 font-bold hover:bg-[#00419e] text-center text-white"
        >
          Ver curso
        </Link>
      </div>
    </article>
  )
}
