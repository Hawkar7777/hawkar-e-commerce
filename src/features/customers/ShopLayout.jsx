import AppLayout from "../../ui/AppLayout";
import CustomerLinks from "./CustomerLinks"; // Capitalized

export default function ShopLayout() {
  return <AppLayout sidebarLinks={CustomerLinks} />;
}
