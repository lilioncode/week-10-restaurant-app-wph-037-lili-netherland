import {
  CategoryShortcuts,
  HomeHero,
  RecommendedSection,
} from '@/features/resto';

export default function HomePage() {
  return (
    <div>
      <HomeHero />
      <CategoryShortcuts />
      <RecommendedSection />
    </div>
  );
}
