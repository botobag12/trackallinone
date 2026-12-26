import {defineArrayMember, defineField, defineType} from 'sanity'
import {BookIcon} from '@sanity/icons/Book'
import {PILLAR_CATEGORIES} from '../../lib/pillar-categories'
import couriers from '../../data/couriers'

/**
 * Pillar guide: one in-depth article per courier category
 * (postal services, express couriers, ...). Rendered at
 * /guides/pillars/[slug] and surfaced as cards on /guides.
 * Supporting posts link up to a pillar through the optional
 * `pillarGuide` reference on the post type.
 */
export const pillarGuideType = defineType({
  name: 'pillarGuide',
  title: 'Pillar Guide',
  type: 'document',
  icon: BookIcon,
  groups: [
    {name: 'content', title: 'Content', default: true},
    {name: 'seo', title: 'SEO'},
    {name: 'relationships', title: 'Relationships'},
    {name: 'publishing', title: 'Publishing'},
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Article Title',
      type: 'string',
      group: 'content',
      validation: (Rule) => Rule.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'content',
      options: {source: 'title', maxLength: 96},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'categoryType',
      title: 'Courier Category',
      type: 'string',
      group: 'content',
      options: {
        layout: 'dropdown',
        list: PILLAR_CATEGORIES.map((category) => ({
          title: category.title,
          value: category.value,
        })),
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Article Summary',
      type: 'text',
      rows: 3,
      group: 'content',
      validation: (Rule) => Rule.max(300),
    }),
    defineField({
      name: 'mainImage',
      title: 'Featured Image',
      type: 'image',
      group: 'content',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alternative Text', type: 'string'}),
        defineField({name: 'caption', title: 'Caption', type: 'string'}),
      ],
    }),
    defineField({
      name: 'body',
      title: 'Article Content',
      description:
        'In-article images belong in the body; each image carries its own alt text and caption.',
      type: 'blockContent',
      group: 'content',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'faqs',
      title: 'Frequently Asked Questions',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'question',
              title: 'Question',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'answer',
              title: 'Answer',
              type: 'text',
              rows: 4,
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {select: {title: 'question'}},
        }),
      ],
    }),
    defineField({
      name: 'officialSources',
      title: 'Official Sources',
      type: 'array',
      group: 'content',
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Source Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Source URL',
              type: 'url',
              validation: (Rule) => Rule.required(),
            }),
            defineField({name: 'publisher', title: 'Publisher', type: 'string'}),
            defineField({
              name: 'accessedAt',
              title: 'Date Accessed',
              type: 'date',
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'publisher'}},
        }),
      ],
    }),
    defineField({
      name: 'seoTitle',
      title: 'SEO Title',
      type: 'string',
      group: 'seo',
      validation: (Rule) => Rule.max(60),
    }),
    defineField({
      name: 'seoDescription',
      title: 'SEO Meta Description',
      type: 'text',
      rows: 3,
      group: 'seo',
      validation: (Rule) => Rule.max(160),
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from Search Engines (noindex)',
      type: 'boolean',
      group: 'seo',
      initialValue: false,
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'author'}],
      group: 'publishing',
    }),
    defineField({
      name: 'reviewer',
      title: 'Reviewer',
      type: 'reference',
      to: [{type: 'author'}],
      group: 'publishing',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publication Date',
      type: 'datetime',
      group: 'publishing',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'updatedAt',
      title: 'Last Updated',
      type: 'datetime',
      group: 'publishing',
    }),
    defineField({
      name: 'displayOrder',
      title: 'Display Order',
      description: 'Lower numbers appear first within a category.',
      type: 'number',
      group: 'publishing',
      initialValue: 100,
    }),
    defineField({
      name: 'featuredOnGuides',
      title: 'Feature on Guides Page',
      type: 'boolean',
      group: 'publishing',
      initialValue: true,
    }),
    defineField({
      name: 'relatedCouriers',
      title: 'Related Couriers',
      type: 'array',
      group: 'relationships',
      of: [
        defineArrayMember({
          type: 'string',
          options: {
            list: couriers.map((courier) => ({
              title: courier.name,
              value: courier.id,
            })),
          },
        }),
      ],
    }),
    defineField({
      name: 'relatedArticles',
      title: 'Related Articles',
      type: 'array',
      group: 'relationships',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'post'}],
        }),
      ],
    }),
    defineField({
      name: 'relatedCountries',
      title: 'Related Country Guides',
      type: 'array',
      group: 'relationships',
      of: [
        defineArrayMember({
          type: 'reference',
          to: [{type: 'countryGuide'}],
        }),
      ],
    }),
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'displayOrderAsc',
      by: [{field: 'displayOrder', direction: 'asc'}],
    },
    {
      title: 'Newest First',
      name: 'publishedAtDesc',
      by: [{field: 'publishedAt', direction: 'desc'}],
    },
  ],
  preview: {
    select: {
      title: 'title',
      categoryType: 'categoryType',
      publishedAt: 'publishedAt',
      media: 'mainImage',
    },
    prepare({title, categoryType, publishedAt, media}) {
      const category = PILLAR_CATEGORIES.find(
        (item) => item.value === categoryType
      )
      return {
        title,
        subtitle: `${category?.title || 'No category selected'}${
          publishedAt
            ? ` • ${new Date(publishedAt).toLocaleDateString()}`
            : ''
        }`,
        media,
      }
    },
  },
})
