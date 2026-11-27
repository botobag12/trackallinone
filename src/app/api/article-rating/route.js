
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const SLUG_REGEX = /^[a-zA-Z0-9/_-]{1,300}$/;

export async function GET(request) {
  try {
    const articleSlug = request.nextUrl.searchParams.get("slug");

    if (!articleSlug || !SLUG_REGEX.test(articleSlug)) {
      return NextResponse.json(
        { error: "Invalid article slug." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "get_article_rating_summary",
      { p_article_slug: articleSlug }
    );

    if (error) {
      console.error("Rating summary error:", error.message);

      return NextResponse.json(
        { error: "Unable to load article ratings." },
        { status: 500 }
      );
    }

    const summary = data?.[0] || {
      average_rating: 0,
      total_ratings: 0,
    };

    return NextResponse.json(summary, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Rating GET error:", error);

    return NextResponse.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const {
      articleSlug,
      visitorId,
      rating,
      comment,
    } = body;

    if (
      typeof articleSlug !== "string" ||
      !SLUG_REGEX.test(articleSlug)
    ) {
      return NextResponse.json(
        { error: "Invalid article." },
        { status: 400 }
      );
    }

    if (
      typeof visitorId !== "string" ||
      !UUID_REGEX.test(visitorId)
    ) {
      return NextResponse.json(
        { error: "Invalid visitor identifier." },
        { status: 400 }
      );
    }

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return NextResponse.json(
        { error: "Please select a rating between 1 and 5." },
        { status: 400 }
      );
    }

    if (
      comment !== undefined &&
      comment !== null &&
      (typeof comment !== "string" || comment.length > 1000)
    ) {
      return NextResponse.json(
        { error: "Your comment must be 1,000 characters or fewer." },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    const { data, error } = await supabase.rpc(
      "submit_article_rating",
      {
        p_article_slug: articleSlug,
        p_visitor_id: visitorId,
        p_rating: rating,
        p_comment: comment?.trim() || null,
      }
    );

    if (error) {
      console.error("Rating submission error:", error.message);

      return NextResponse.json(
        { error: "Unable to submit your rating. Please try again." },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { error: "You have already rated this article from this browser." },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Thank you for rating this article!",
    });
  } catch (error) {
    console.error("Rating POST error:", error);

    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
