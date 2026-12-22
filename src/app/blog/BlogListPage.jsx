import { guideCard } from "@/components/TravelPage/Article";
import GuideGrid from "@/components/TravelPage/GuideGrid";
import { ListPage } from "@/components/TravelPage/TravelPage";

export default function BlogListPage({ initialData = [] }) {
  const guides = initialData.filter((post) => post.url).map((post) => ({ ...guideCard(post), topic: post.topic || "", image: post.main_image || post.image }));
  const count = {};
  guides.forEach((guide) => { if (guide.topic) count[guide.topic] = (count[guide.topic] || 0) + 1; });
  const topics = Object.keys(count).sort((a, b) => count[b] - count[a]);
  return (
    <ListPage
      crumbs={[{ name: "Home", href: "/" }]}
      title="Travel guides"
      lead="Timings, routes, festivals and practical tips for Varanasi, Ayodhya and beyond, from the Modern World Travel team."
    >
      <GuideGrid guides={guides} topics={topics} />
    </ListPage>
  );
}
