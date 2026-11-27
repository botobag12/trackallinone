
import { defineType, defineField, defineArrayMember } from "sanity";

export const courierProfileType = defineType({
  name: "courierProfile",
  title: "Courier Profile",
  type: "document",

  groups: [
    {
      name: "basic",
      title: "Basic Information",
      default: true,
    },
    {
      name: "company",
      title: "Company Information",
    },
    {
      name: "coverage",
      title: "Countries & Coverage",
    },
    {
      name: "offices",
      title: "Office Network",
    },
    {
      name: "services",
      title: "Services",
    },
    {
      name: "content",
      title: "Page Content",
    },
    {
      name: "faqs",
      title: "FAQs",
    },
    {
      name: "seo",
      title: "SEO & Verification",
    },
    {
      name: "sources",
      title: "Sources",
    },
  ],

  fields: [
    // ==========================================
    // BASIC INFORMATION
    // ==========================================

    defineField({
      name: "courierId",
      title: "Courier ID",
      type: "string",
      group: "basic",
      description:
        "Must exactly match the courier ID in src/data/couriers.js.",
      options: {
        list: [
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
          { title: "DPD", value: "dpd" },
        ],
      },
     
validation: (Rule) =>
  Rule.required().custom(async (value, context) => {
    if (!value) return true;

    const { document, getClient } = context;

    const documentId = document?._id?.replace(/^drafts\./, "");

    if (!documentId) {
      return "Unable to verify this courier ID. Please try again.";
    }

    const draftId = `drafts.${documentId}`;

    const client = getClient({ apiVersion: "2025-01-01" });

    const duplicate = await client.fetch(
      `count(*[
        _type == "courierProfile" &&
        courierId == $courierId &&
        _id != $documentId &&
        _id != $draftId
      ])`,
      {
        courierId: value,
        documentId,
        draftId,
      }
    );

    return duplicate === 0
      ? true
      : "A profile for this courier ID already exists.";
  }),
    }),

    defineField({
      name: "companyName",
      title: "Company Name",
      type: "string",
      group: "basic",
      validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "shortDescription",
      title: "Short Description",
      type: "text",
      rows: 3,
      group: "basic",
      description:
        "A concise company description for introductory use.",
    }),

    defineField({
      name: "companyLogo",
      title: "Company Logo",
      type: "image",
      group: "basic",
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: "alt",
          title: "Alternative Text",
          type: "string",
        }),
      ],
    }),

    // ==========================================
    // COMPANY INFORMATION
    // ==========================================

    defineField({
      name: "foundedYear",
      title: "Founded Year",
      type: "string",
      group: "company",
      description:
        "Enter the year or an approximate period when reliably documented.",
    }),

    defineField({
      name: "foundingLocation",
      title: "Founding Location",
      type: "string",
      group: "company",
    }),

    defineField({
      name: "headquarters",
      title: "Headquarters",
      type: "string",
      group: "company",
      description:
        "Enter the current headquarters location, if verified.",
    }),

    defineField({
      name: "countryOfOrigin",
      title: "Country of Origin",
      type: "string",
      group: "company",
    }),

    defineField({
      name: "companyType",
      title: "Company Type",
      type: "string",
      group: "company",
      description:
        "For example: National postal operator, private courier, or international logistics company.",
    }),

    defineField({
      name: "parentCompany",
      title: "Parent Company",
      type: "string",
      group: "company",
      description:
        "Optional. Enter the parent organization where applicable.",
    }),

    defineField({
      name: "companyOverview",
      title: "Company Overview",
      type: "blockContent",
      group: "content",
      description:
        "Explain what the company does, who it serves, and its position in the delivery industry.",
    }),

    defineField({
      name: "companyHistory",
      title: "Company History",
      type: "blockContent",
      group: "content",
      description:
        "Cover its founding, major developments, milestones, and ownership changes where relevant.",
    }),

    // ==========================================
    // COUNTRIES & COVERAGE
    // ==========================================

    defineField({
      name: "coverageOverview",
      title: "Coverage Overview",
      type: "blockContent",
      group: "coverage",
      description:
        "Explain the company's overall geographical coverage and how its network operates.",
    }),

    defineField({
      name: "operatingCountries",
      title: "Operating Countries",
      type: "array",
      group: "coverage",
      description:
        "Distinguish direct company operations from partner-based delivery coverage.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "country",
              title: "Country",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),

            defineField({
              name: "coverageType",
              title: "Coverage Type",
              type: "string",
              options: {
                list: [
                  {
                    title: "Direct Operations",
                    value: "direct",
                  },
                  {
                    title: "Partner Network",
                    value: "partner",
                  },
                  {
                    title: "Limited / Selected Services",
                    value: "limited",
                  },
                  {
                    title: "Service-Dependent",
                    value: "service-dependent",
                  },
                ],
              },
              validation: (Rule) => Rule.required(),
            }),

            defineField({
              name: "details",
              title: "Coverage Details",
              type: "text",
              rows: 3,
            }),
          ],
          preview: {
            select: {
              title: "country",
              subtitle: "coverageType",
            },
          },
        }),
      ],
    }),

    // ==========================================
    // OFFICE NETWORK
    // ==========================================

    defineField({
      name: "officeNetworkOverview",
      title: "Office Network Overview",
      type: "blockContent",
      group: "offices",
      description:
        "Describe branches, sorting facilities, service points, or postal offices.",
    }),

    defineField({
      name: "officeCount",
      title: "Total Office / Branch Count",
      type: "number",
      group: "offices",
      description:
        "Optional. Enter only a reliably verified number. Leave empty if no dependable figure is available.",
      validation: (Rule) => Rule.min(0).integer(),
    }),

    defineField({
      name: "officeCountDescription",
      title: "Office Count Explanation",
      type: "text",
      rows: 3,
      group: "offices",
      description:
        "Explain what the number represents, its geographical scope, and any limitations.",
    }),

    defineField({
      name: "officeCountVerifiedAt",
      title: "Office Count Last Verified",
      type: "date",
      group: "offices",
    }),

    defineField({
      name: "officeLocations",
      title: "Office Distribution",
      type: "array",
      group: "offices",
      description:
        "Optional regional or city-level distribution. Do not enter estimated figures as confirmed counts.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "country",
              title: "Country",
              type: "string",
            }),

            defineField({
              name: "region",
              title: "State / Province / Region",
              type: "string",
            }),

            defineField({
              name: "city",
              title: "City",
              type: "string",
            }),

            defineField({
              name: "officeCount",
              title: "Number of Offices",
              type: "number",
              validation: (Rule) => Rule.min(0).integer(),
            }),

            defineField({
              name: "details",
              title: "Additional Details",
              type: "text",
              rows: 2,
            }),
          ],
          preview: {
            select: {
              title: "city",
              subtitle: "country",
            },
          },
        }),
      ],
    }),

    // ==========================================
    // SERVICES
    // ==========================================

    defineField({
      name: "servicesOverview",
      title: "Services Overview",
      type: "blockContent",
      group: "services",
      description:
        "Explain the company's main delivery, postal, freight, and logistics services.",
    }),

    defineField({
      name: "services",
      title: "Individual Services",
      type: "array",
      group: "services",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "name",
              title: "Service Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),

            defineField({
              name: "description",
              title: "Service Description",
              type: "text",
              rows: 3,
            }),

            defineField({
              name: "serviceType",
              title: "Service Category",
              type: "string",
              options: {
                list: [
                  { title: "Domestic Delivery", value: "domestic" },
                  { title: "International Delivery", value: "international" },
                  { title: "Express Delivery", value: "express" },
                  { title: "Postal Services", value: "postal" },
                  { title: "Freight & Cargo", value: "freight" },
                  { title: "E-commerce Logistics", value: "ecommerce" },
                  { title: "Business Logistics", value: "business" },
                  { title: "Other", value: "other" },
                ],
              },
            }),
          ],
          preview: {
            select: {
              title: "name",
              subtitle: "serviceType",
            },
          },
        }),
      ],
    }),

    // ==========================================
    // LOGISTICS NETWORK
    // ==========================================

    defineField({
      name: "logisticsNetwork",
      title: "Logistics Network",
      type: "blockContent",
      group: "content",
      description:
        "Describe sorting facilities, transportation, distribution, delivery partners, and network operations.",
    }),

    // ==========================================
    // TRACKING INFORMATION
    // ==========================================

    defineField({
      name: "trackingInformation",
      title: "Tracking Information",
      type: "blockContent",
      group: "content",
      description:
        "Explain how this company's tracking system works, what customers can expect, and any relevant limitations.",
    }),

    // ==========================================
    // CUSTOMER SUPPORT
    // ==========================================

    defineField({
      name: "customerSupport",
      title: "Customer Support",
      type: "blockContent",
      group: "content",
      description:
        "Explain the company's official support options and how customers can request assistance.",
    }),

    // ==========================================
    // FAQS
    // ==========================================

    defineField({
      name: "faqs",
      title: "Courier FAQs",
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
            },
          },
        }),
      ],
    }),

    // ==========================================
    // SEO & VERIFICATION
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
      title: "Profile Last Verified",
      type: "date",
      group: "seo",
      description:
        "The date when the profile's factual information was last checked.",
    }),

    // ==========================================
    // SOURCES
    // ==========================================

    defineField({
      name: "sources",
      title: "Information Sources",
      type: "array",
      group: "sources",
      description:
        "Record the sources used to verify company information, coverage, services, and office figures.",
      of: [
        defineArrayMember({
          type: "object",
          fields: [
            defineField({
              name: "sourceName",
              title: "Source Name",
              type: "string",
              validation: (Rule) => Rule.required(),
            }),

            defineField({
              name: "url",
              title: "Source URL",
              type: "url",
              validation: (Rule) => Rule.required(),
            }),

            defineField({
              name: "sourceType",
              title: "Source Type",
              type: "string",
              options: {
                list: [
                  { title: "Official Company Website", value: "official" },
                  { title: "Government Source", value: "government" },
                  { title: "Company Report", value: "report" },
                  { title: "Reliable News Source", value: "news" },
                  { title: "Other", value: "other" },
                ],
              },
            }),

            defineField({
              name: "checkedAt",
              title: "Date Checked",
              type: "date",
            }),

            defineField({
              name: "notes",
              title: "What This Source Verifies",
              type: "text",
              rows: 3,
            }),
          ],
          preview: {
            select: {
              title: "sourceName",
              subtitle: "sourceType",
            },
          },
        }),
      ],
    }),
  ],

  preview: {
    select: {
      title: "companyName",
      subtitle: "courierId",
      media: "companyLogo",
    },
  },
});
