
import { defineArrayMember, defineField, defineType } from "sanity";

const courierOptions = [
  { title: "TCS", value: "tcs" },
  { title: "Leopards Courier", value: "leopards" },
  { title: "BlueEx", value: "blueex" },
  { title: "M&P Courier", value: "mp" },
  { title: "Pakistan Post", value: "pakistan-post" },
  { title: "Trax", value: "trax" },
  { title: "USPS", value: "usps" },
  { title: "FedEx", value: "fedex" },
  { title: "UPS", value: "ups" },
  { title: "DHL", value: "dhl" },
  { title: "Aramex", value: "aramex" },
  { title: "SF Express", value: "sf-express" },
  { title: "Royal Mail", value: "royal-mail" },
  { title: "Evri", value: "evri" },
  { title: "Canada Post", value: "canada-post" },
  { title: "Australia Post", value: "australia-post" },
  { title: "Japan Post", value: "japan-post" },
  { title: "India Post", value: "india-post" },
  { title: "Poste Italiane", value: "poste-italiane" },
  { title: "Correos", value: "correos" },
  { title: "GLS", value: "gls" },
  { title: "DPD Europe & UK", value: "dpd" },
];

export const courierGuideType = defineType({
  name: "courierGuide",
  title: "Courier Tracking Guide",
  type: "document",

  groups: [
    { name: "basic", title: "Basic Information", default: true },
    { name: "tracking", title: "Tracking Information" },
    { name: "statuses", title: "Tracking Statuses" },
    { name: "delivery", title: "Delivery Lifecycle" },
    { name: "business", title: "Business Integration" },
    { name: "charges", title: "Shipping Charges" },
    { name: "problems", title: "Tracking Problems" },
    { name: "faqs", title: "FAQs" },
    { name: "seo", title: "SEO & Publishing" },
  ],

  fields: [
    // BASIC INFORMATION
    defineField({
      name: "courierId",
      title: "Courier",
      type: "string",
      group: "basic",
      options: {
        layout: "dropdown",
        list: courierOptions,
      },
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "pageTitle",
      title: "Page Heading",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.required().max(100),
    }),

    defineField({
      name: "introduction",
      title: "Introduction",
      description: "A short introduction displayed near the top of the guide.",
      type: "text",
      rows: 4,
      group: "basic",
      validation: (Rule) => Rule.required().max(500),
    }),

    defineField({
      name: "heroDescription",
      title: "Hero Description",
      type: "text",
      rows: 3,
      group: "basic",
      validation: (Rule) => Rule.max(250),
    }),

    // TRACKING INFORMATION
    defineField({
      name: "trackingNumberInfo",
      title: "Tracking Number Explanation",
      description: "Explain where customers can find their tracking number and how it works.",
      type: "blockContent",
      group: "tracking",
    }),

    defineField({
      name: "trackingNumberExamples",
      title: "Tracking Number Examples",
      description: "Add only formats and examples verified from reliable sources.",
      type: "array",
      group: "tracking",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "label",
              title: "Format Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "example",
              title: "Example",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Explanation",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "label",
              subtitle: "example",
            },
          },
        }),
      ],
    }),

    defineField({
      name: "howToTrack",
      title: "How to Track a Shipment",
      type: "blockContent",
      group: "tracking",
    }),

    defineField({
      name: "whenToTrack",
      title: "When Should Customers Track?",
      type: "blockContent",
      group: "tracking",
    }),

    // TRACKING STATUSES
    defineField({
      name: "trackingStatuses",
      title: "Tracking Status Explanations",
      type: "array",
      group: "statuses",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "status",
              title: "Status Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "meaning",
              title: "What It Means",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "nextStep",
              title: "What Should the Customer Do?",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "status",
              subtitle: "meaning",
            },
          },
        }),
      ],
    }),

    // DELIVERY LIFECYCLE
    defineField({
      name: "deliveryStages",
      title: "Shipment Delivery Stages",
      description: "Add the stages in their usual chronological order.",
      type: "array",
      group: "delivery",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "stage",
              title: "Stage Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Stage Description",
              type: "text",
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "stage",
              subtitle: "description",
            },
          },
        }),
      ],
    }),

    // BUSINESS INTEGRATION
    defineField({
      name: "integrationOverview",
      title: "Business Integration Overview",
      type: "blockContent",
      group: "business",
    }),

    defineField({
      name: "integrationMethods",
      title: "Available Integration Methods",
      type: "array",
      group: "business",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "method",
              title: "Integration Method",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Description",
              type: "text",
              rows: 3,
            }),
          ],
          preview: {
            select: {
              title: "method",
              subtitle: "description",
            },
          },
        }),
      ],
    }),

    // SHIPPING CHARGES
    defineField({
      name: "chargesOverview",
      title: "Shipping Charges Overview",
      type: "blockContent",
      group: "charges",
    }),

    defineField({
      name: "chargeFactors",
      title: "Factors Affecting Delivery Charges",
      type: "array",
      group: "charges",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "factor",
              title: "Pricing Factor",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "description",
              title: "Explanation",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "factor",
              subtitle: "description",
            },
          },
        }),
      ],
    }),

    // TRACKING PROBLEMS
    defineField({
      name: "commonIssues",
      title: "Common Tracking Problems",
      type: "array",
      group: "problems",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "issue",
              title: "Problem",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "reason",
              title: "Possible Reason",
              type: "text",
              rows: 2,
            }),
            defineField({
              name: "solution",
              title: "Recommended Solution",
              type: "text",
              rows: 3,
            }),
          ],
          preview: {
            select: {
              title: "issue",
              subtitle: "reason",
            },
          },
        }),
      ],
    }),

    // FAQS
    defineField({
      name: "faqs",
      title: "Frequently Asked Questions",
      type: "array",
      group: "faqs",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "question",
              title: "Question",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: "answer",
              title: "Answer",
              type: "text",
              rows: 4,
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: "question",
              subtitle: "answer",
            },
          },
        }),
      ],
    }),

    // SEO AND PUBLISHING
    defineField({
      name: "seoTitle",
      title: "SEO Title",
      type: "string",
      group: "seo",
      validation: (Rule) => Rule.max(60),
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
    }),

    defineField({
      name: "publishedAt",
      title: "Guide Publication Date",
      type: "datetime",
      group: "seo",
    }),
  ],

  preview: {
    select: {
      title: "pageTitle",
      courierId: "courierId",
      publishedAt: "publishedAt",
    },
    prepare({ title, courierId, publishedAt }) {
      return {
        title: title || "Untitled Courier Guide",
        subtitle: `${courierId || "No courier selected"}${
          publishedAt ? ` • ${new Date(publishedAt).toLocaleDateString()}` : " • Draft"
        }`,
      };
    },
  },
});
