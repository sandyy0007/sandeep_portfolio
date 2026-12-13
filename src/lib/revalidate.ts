import { revalidatePath, revalidateTag } from "next/cache";

export function revalidatePortfolio() {
  try {
    revalidateTag("portfolio");
    revalidatePath("/");
  } catch (err) {
    console.error("Revalidation warning:", err);
  }
}
