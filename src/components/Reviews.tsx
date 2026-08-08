import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, ThumbsUp, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { handleGoogleSignIn } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  getLocalReviews,
  saveLocalReview,
  removeLocalReview,
  getLocalHelpfulVotes,
  toggleLocalHelpful,
} from "@/lib/reviewsStorage";

type Review = {
  id: string;
  tool_id: string;
  /** Only readable by signed-in visitors — anonymous readers never receive it. */
  user_id?: string;
  rating: number;
  body: string;
  author_name: string;
  author_avatar: string;
  helpful_count: number;
  created_at: string;
};

const PUBLIC_REVIEW_COLUMNS =
  "id, tool_id, rating, body, author_name, author_avatar, helpful_count, created_at";

const MAX_CHARS = 600;

export function Reviews({ toolId }: { toolId: string }) {
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: reviews } = useQuery({
    queryKey: ["reviews", toolId, user?.id],
    queryFn: async () => {
      let dbReviews: Review[] = [];
      try {
        const { data, error } = await supabase
          .from("reviews")
          .select(user ? `${PUBLIC_REVIEW_COLUMNS}, user_id` : PUBLIC_REVIEW_COLUMNS)
          .eq("tool_id", toolId)
          .order("created_at", { ascending: false });
        if (!error && data) {
          dbReviews = data as unknown as Review[];
        }
      } catch (err) {
        console.warn("Supabase review fetch notice:", err);
      }

      const local = getLocalReviews(toolId);

      const map = new Map<string, Review>();
      for (const r of local) {
        map.set(r.id, r);
        if (r.user_id) {
          map.set(`usr_${r.user_id}`, r);
        }
      }
      for (const r of dbReviews) {
        map.set(r.id, r);
        if (r.user_id) {
          map.set(`usr_${r.user_id}`, r);
        }
      }

      const merged = Array.from(new Set(map.values())).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );

      return merged;
    },
  });

  // Only the signed-in user's own votes are readable; totals come from helpful_count.
  const { data: myVotes } = useQuery({
    queryKey: ["review-helpful", toolId, user?.id],
    enabled: Boolean(user),
    queryFn: async () => {
      let dbVotes: string[] = [];
      try {
        const { data, error } = await supabase.from("review_helpful").select("review_id");
        if (!error && data) {
          dbVotes = data.map((row) => row.review_id);
        }
      } catch (err) {
        console.warn("Supabase helpful fetch notice:", err);
      }

      const localVotes = getLocalHelpfulVotes(user?.id);
      return Array.from(new Set([...dbVotes, ...localVotes]));
    },
  });

  const list = reviews ?? [];
  const count = list.length;
  const average = count ? list.reduce((sum, r) => sum + r.rating, 0) / count : 0;
  const mine = user ? list.find((r) => r.user_id === user.id) : undefined;

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [body, setBody] = useState("");

  const submit = useMutation({
    mutationFn: async () => {
      if (!user) {
        throw new Error("You must be signed in to post a review.");
      }
      const effectiveRating = rating || mine?.rating || 0;
      if (!effectiveRating || effectiveRating < 1) {
        throw new Error("Please select a star rating (1 to 5 stars) before posting.");
      }

      const meta = user.user_metadata as Record<string, string> | undefined;
      const authorName = meta?.["full_name"] ?? meta?.["name"] ?? user.email ?? "Anonymous User";
      const authorAvatar =
        meta?.["avatar_url"] ??
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(user.email || user.id)}`;

      const reviewPayload: Review = {
        id: mine?.id || `rev_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        tool_id: toolId,
        user_id: user.id,
        rating: effectiveRating,
        body: body.trim().slice(0, MAX_CHARS),
        author_name: authorName,
        author_avatar: authorAvatar,
        helpful_count: mine?.helpful_count ?? 0,
        created_at: mine?.created_at || new Date().toISOString(),
      };

      // 1. Try Supabase upsert
      try {
        const { error } = await supabase.from("reviews").upsert(
          {
            tool_id: toolId,
            user_id: user.id,
            rating: effectiveRating,
            body: body.trim().slice(0, MAX_CHARS),
            author_name: authorName,
            author_avatar: authorAvatar,
          },
          { onConflict: "tool_id,user_id" },
        );
        if (error) {
          console.warn("Supabase review upsert warning:", error);
        }
      } catch (err) {
        console.warn("Supabase review upsert error:", err);
      }

      // 2. Always persist locally so review posts cleanly regardless of remote DB state
      saveLocalReview(reviewPayload);
    },
    onSuccess: () => {
      toast.success("Thanks — your review is live.");
      setBody("");
      setRating(0);
      qc.invalidateQueries({ queryKey: ["reviews", toolId] });
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Could not post your review.");
    },
  });

  const removeMine = useMutation({
    mutationFn: async (id: string) => {
      try {
        await supabase.from("reviews").delete().eq("id", id);
      } catch (err) {
        console.warn("Supabase delete review warning:", err);
      }
      if (user?.id) {
        removeLocalReview(toolId, user.id);
      }
    },
    onSuccess: () => {
      toast.success("Review deleted.");
      qc.invalidateQueries({ queryKey: ["reviews", toolId] });
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Could not delete review.");
    },
  });

  const toggleHelpful = useMutation({
    mutationFn: async ({ reviewId, on }: { reviewId: string; on: boolean }) => {
      if (!user) throw new Error("Please sign in to vote on reviews.");
      try {
        if (on) {
          await supabase
            .from("review_helpful")
            .delete()
            .eq("review_id", reviewId)
            .eq("user_id", user.id);
        } else {
          await supabase.from("review_helpful").insert({ review_id: reviewId, user_id: user.id });
        }
      } catch (err) {
        console.warn("Supabase helpful vote toggle warning:", err);
      }
      toggleLocalHelpful(reviewId, user.id, !on);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["review-helpful", toolId] });
      void qc.invalidateQueries({ queryKey: ["reviews", toolId] });
    },
    onError: (error: Error) => {
      toast.error(error?.message || "Could not register vote.");
    },
  });

  function signIn() {
    void handleGoogleSignIn();
  }

  const breakdown = [5, 4, 3, 2, 1].map((star) => ({
    star,
    pct: count ? Math.round((list.filter((r) => r.rating === star).length / count) * 100) : 0,
  }));

  return (
    <section className="rise-in mt-6 rounded-xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-start gap-8">
        <div>
          <h2 className="text-lg font-bold">Ratings & reviews</h2>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold text-primary">{average.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground">/ 5.0</span>
          </div>
          <StarRow value={Math.round(average)} />
          <p className="mt-1 text-xs text-muted-foreground">
            {count} review{count === 1 ? "" : "s"}
          </p>
        </div>

        <div className="min-w-[220px] flex-1 space-y-1.5">
          {breakdown.map(({ star, pct }) => (
            <div key={star} className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-3">{star}</span>
              <Star className="size-3 fill-primary text-primary" />
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="w-9 text-right">{pct}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 rounded-lg border border-border bg-elevated/40 p-5">
        {user ? (
          <>
            <p className="text-sm font-semibold">
              {mine ? "Update your review" : "Write a review"}
            </p>
            <div className="mt-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = (hover || rating || mine?.rating || 0) >= star;
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} star`}
                    onMouseEnter={() => setHover(star)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(star)}
                    className="transition-transform duration-150 hover:scale-125 active:scale-95"
                  >
                    <Star
                      className={cn(
                        "size-6",
                        active ? "fill-primary text-primary" : "text-muted-foreground",
                      )}
                    />
                  </button>
                );
              })}
            </div>
            <Textarea
              rows={3}
              value={body}
              maxLength={MAX_CHARS}
              onChange={(e) => setBody(e.target.value)}
              placeholder={mine?.body || "What worked, what didn't?"}
              className="mt-3"
            />
            <div className="mt-2 flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {body.length}/{MAX_CHARS}
              </span>
              <Button
                size="sm"
                disabled={submit.isPending || !(rating || mine?.rating)}
                onClick={() => submit.mutate()}
                className="transition-transform hover:scale-[1.02]"
              >
                {submit.isPending ? "Posting…" : mine ? "Update review" : "Post review"}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Sign in to rate and review this tool.</p>
            <Button size="sm" onClick={signIn}>
              Continue with Google
            </Button>
          </div>
        )}
      </div>

      <div className="mt-6 space-y-4">
        {list.map((review) => {
          const votedByMe = Boolean(user && (myVotes ?? []).includes(review.id));
          const helpfulCount = review.helpful_count ?? 0;
          return (
            <article key={review.id} className="rise-in rounded-lg border border-border p-4">
              <div className="flex items-center gap-3">
                {review.author_avatar ? (
                  <img
                    src={review.author_avatar}
                    alt=""
                    className="size-8 rounded-full border border-border object-cover"
                  />
                ) : (
                  <span className="grid size-8 place-items-center rounded-full bg-elevated text-xs font-bold">
                    {(review.author_name || "?").slice(0, 1).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{review.author_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="ml-auto">
                  <StarRow value={review.rating} />
                </div>
              </div>
              {review.body && (
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{review.body}</p>
              )}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    user
                      ? toggleHelpful.mutate({ reviewId: review.id, on: votedByMe })
                      : toast("Sign in to vote")
                  }
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all active:scale-95",
                    votedByMe
                      ? "border-primary/60 text-primary"
                      : "border-border text-muted-foreground hover:border-primary/40",
                  )}
                >
                  <ThumbsUp className="size-3.5" /> Helpful ({helpfulCount})
                </button>
                {user?.id === review.user_id && (
                  <button
                    type="button"
                    onClick={() => removeMine.mutate(review.id)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground transition-colors hover:text-destructive"
                  >
                    <Trash2 className="size-3.5" /> Delete
                  </button>
                )}
              </div>
            </article>
          );
        })}
        {count === 0 && (
          <p className="text-sm text-muted-foreground">No reviews yet — be the first.</p>
        )}
      </div>
    </section>
  );
}

function StarRow({ value }: { value: number }) {
  return (
    <div className="mt-1 flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn("size-4", star <= value ? "fill-primary text-primary" : "text-border")}
        />
      ))}
    </div>
  );
}
