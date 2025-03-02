
interface AIConfigHeaderProps {
  title: string;
  description: string;
}

export function AIConfigHeader({ title, description }: AIConfigHeaderProps) {
  return (
    <div className="md:mb-8 px-2">
      <h1 className="text-lg md:text-2xl font-bold text-slate-900">{title}</h1>
      <p className="text-sm md:text-base text-slate-600">{description}</p>
    </div>
  );
}
