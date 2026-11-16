import { HomeRoute } from '../components/routes';

// ?cat=Contos filtra a home, como no layout original
export default function HomePage({ searchParams }: { searchParams: { cat?: string } }) {
  return <HomeRoute selectedCategory={searchParams.cat || null} />;
}
