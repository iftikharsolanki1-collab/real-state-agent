export type StoredReview = {
  id: string;
  tool_id: string;
  user_id?: string;
  rating: number;
  body: string;
  author_name: string;
  author_avatar: string;
  helpful_count: number;
  created_at: string;
};

const REVIEWS_KEY = "iqra_local_reviews_v1";
const HELPFUL_KEY = "iqra_local_review_helpful_v1";

export function getLocalReviews(toolId: string): StoredReview[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) return [];
    const all: StoredReview[] = JSON.parse(raw);
    return all.filter((r) => r.tool_id === toolId);
  } catch {
    return [];
  }
}

export function saveLocalReview(review: StoredReview): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    const all: StoredReview[] = raw ? JSON.parse(raw) : [];

    const index = all.findIndex(
      (r) =>
        r.id === review.id ||
        (review.user_id && r.tool_id === review.tool_id && r.user_id === review.user_id),
    );

    if (index >= 0) {
      all[index] = { ...all[index], ...review };
    } else {
      all.unshift(review);
    }

    localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
  } catch (err) {
    console.warn("Failed to save local review:", err);
  }
}

export function removeLocalReview(toolId: string, userId: string): void {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) return;
    const all: StoredReview[] = JSON.parse(raw);
    const filtered = all.filter((r) => !(r.tool_id === toolId && r.user_id === userId));
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(filtered));
  } catch (err) {
    console.warn("Failed to remove local review:", err);
  }
}

export function getLocalHelpfulVotes(userId?: string): string[] {
  if (typeof window === "undefined" || !userId) return [];
  try {
    const raw = localStorage.getItem(`${HELPFUL_KEY}_${userId}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function toggleLocalHelpful(reviewId: string, userId: string, isAdding: boolean): void {
  if (typeof window === "undefined" || !userId) return;
  try {
    const key = `${HELPFUL_KEY}_${userId}`;
    const raw = localStorage.getItem(key);
    let list: string[] = raw ? JSON.parse(raw) : [];

    if (isAdding) {
      if (!list.includes(reviewId)) list.push(reviewId);
    } else {
      list = list.filter((id) => id !== reviewId);
    }
    localStorage.setItem(key, JSON.stringify(list));

    const revsRaw = localStorage.getItem(REVIEWS_KEY);
    if (revsRaw) {
      const all: StoredReview[] = JSON.parse(revsRaw);
      const target = all.find((r) => r.id === reviewId);
      if (target) {
        target.helpful_count = Math.max(0, (target.helpful_count || 0) + (isAdding ? 1 : -1));
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
      }
    }
  } catch (err) {
    console.warn("Failed to toggle local helpful vote:", err);
  }
}
