import { drupalGet, rethrowIfDrupalDown } from "@/lib/drupal";
import { Header } from "./Header";
export default async function HeaderWrapper() {
  try {
    const menuList = (await drupalGet("api/header-menu"))?.data;
    return <Header menuList={menuList} />;
  } catch (error) {
    rethrowIfDrupalDown(error);
    console.error("Failed to fetch header menu:", error);
    return <Header menuList={[]} />;
  }
}
