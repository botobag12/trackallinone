
import {
  defineField,
  defineType,
  defineArrayMember,
} from "sanity";

export const countryGuideType = defineType({
  name: "countryGuide",
  title: "Country Courier Guide",
  type: "document",

  groups: [
    {
      name: "basic",
      title: "Country Information",
      default: true,
    },
    {
      name: "couriers",
      title: "Related Courier Services",
    },
    {
      name: "content",
      title: "Article Content",
    },
    {
      name: "seo",
      title: "SEO & Publishing",
    },
  ],

  fields: [
    // ==========================================
    // COUNTRY INFORMATION
    // ==========================================

    defineField({
      name: "countryName",
      title: "Country Name",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.required().max(80),
    }),

    defineField({
      name: "slug",
      title: "URL Slug",
      type: "slug",
      group: "basic",
      options: {
        source: "countryName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "flagEmoji",
      title: "Country Flag",
      type: "string",
      group: "basic",
      description:
        "Enter the country's flag emoji, for example 🇵🇰.",
    }),

    defineField({
      name: "introduction",
      title: "Introduction",
      type: "text",
      rows: 4,
      group: "basic",
      description:
        "Briefly introduce the country's postal and courier delivery landscape.",
      validation: (Rule) =>
        Rule.required().max(600),
    }),

    // ==========================================
    // RELATED COURIER SERVICES
    // ==========================================

    defineField({
      name: "relatedCouriers",
      title: "Related Courier Profiles",
      type: "array",
      group: "couriers",
      description:
        "Select existing courier profiles relevant to this country. Their tracking guide links will be generated automatically on the website.",
      of: [
        defineArrayMember({
          type: "reference",
          to: [{ type: "courierProfile" }],
        }),
      ],
      validation: (Rule) => Rule.unique(),
    }),

    // ==========================================
    // ARTICLE CONTENT
    // ==========================================

    defineField({
      name: "body",
      title: "Country Guide Content",
      type: "blockContent",
      group: "content",
      description:
        "Write the country guide using headings, paragraphs, lists, and links. Add general country information here. Related courier profiles are managed separately in the Related Courier Services tab.",
      validation: (Rule) => Rule.required(),
    }),

    // ==========================================
    // SEO & PUBLISHING
    // ==========================================

    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      group: "seo",
      validation: (Rule) => Rule.max(70),
    }),

    defineField({
      name: "seoDescription",
      title: "SEO Meta Description",
      type: "text",
      rows: 3,
      group: "seo",
      validation: (Rule) => Rule.max(160),
    }),

    defineField({
      name: "lastVerifiedAt",
      title: "Content Last Verified",
      type: "date",
      group: "seo",
      description:
        "The date when the country and courier information was last checked.",
    }),

    defineField({
      name: "publishedAt",
      title: "Publication Date",
      type: "datetime",
      group: "seo",
      description:
        "Required for the country guide to appear on the public website.",
      validation: (Rule) => Rule.required(),
    }),
  ],

  orderings: [
    {
      title: "Country Name (A–Z)",
      name: "countryNameAsc",
      by: [
        {
          field: "countryName",
          direction: "asc",
        },
      ],
    },
    {
      title: "Newest First",
      name: "publishedAtDesc",
      by: [
        {
          field: "publishedAt",
          direction: "desc",
        },
      ],
    },
  ],

  preview: {
    select: {
      title: "countryName",
      subtitle: "slug.current",
    },
    prepare({ title, subtitle }) {
      return {
        title: title || "Untitled Country Guide",
        subtitle: subtitle
          ? `/${subtitle}`
          : "Slug not set",
      };
    },
  },
});
