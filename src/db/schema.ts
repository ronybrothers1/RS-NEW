import { 
  pgTable, 
  index,
  uniqueIndex,
  uuid, 
  text, 
  timestamp, 
  boolean, 
  numeric,
  integer,
  json,
  pgEnum
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const roleEnum = pgEnum('role', ['ADMIN', 'OPERATOR', 'USER', 'ADMIN_KECAMATAN']);
export const trxTypeEnum = pgEnum('trx_type', ['IN', 'OUT']);
export const financialTransactionCategoryEnum = pgEnum(
  'financial_transaction_category',
  ['INCOME', 'EXPENSE', 'LOAN_OUT', 'LOAN_REPAYMENT']
);
export const articleStatusEnum = pgEnum('article_status', ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED']);
export const donationStatusEnum = pgEnum('donation_status', ['PENDING', 'SUCCESS', 'FAILED']);
export const programStatusEnum = pgEnum('program_status', ['ACTIVE', 'INACTIVE']);
export const campaignStatusEnum = pgEnum('campaign_status', ['DRAFT', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED']);

export const assistanceApplicationStatusEnum = pgEnum(
  'assistance_application_status',
  [
    'DRAFT',
    'SUBMITTED',
    'NEEDS_REVISION',
    'APPROVED',
    'REJECTED',
  ]
);

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  email: text('email').unique().notNull(),
  phone: text('phone'),
  emailVerifiedAt: timestamp('email_verified_at'),
  passwordHash: text('password_hash').notNull(),
  role: roleEnum('role').default('OPERATOR').notNull(),
  sessionVersion: integer('session_version').default(0).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex('users_email_lower_unique')
    .on(sql`lower(${table.email})`),
]);

export const emailVerificationCodes = pgTable('email_verification_codes', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .unique()
    .notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  attempts: integer('attempts').default(0).notNull(),
  lastSentAt: timestamp('last_sent_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const passwordResetCodes = pgTable('password_reset_codes', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .unique()
    .notNull(),
  codeHash: text('code_hash').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  attempts: integer('attempts').default(0).notNull(),
  lastSentAt: timestamp('last_sent_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
export const programs = pgTable('programs', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  icon: text('icon').notNull(),
  description: text('description'),
  targetAmount: numeric('target_amount'),
  status: programStatusEnum('status').default('ACTIVE').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const assistanceApplications = pgTable('assistance_applications', {
  id: uuid('id').defaultRandom().primaryKey(),

  applicantId: uuid('applicant_id')
    .references(() => users.id, { onDelete: 'restrict' })
    .notNull(),

  programId: uuid('program_id')
    .references(() => programs.id, { onDelete: 'restrict' })
    .notNull(),

  title: text('title').notNull(),
  beneficiaryName: text('beneficiary_name').notNull(),
  applicantRelationship: text('applicant_relationship').notNull(),
  contactWhatsapp: text('contact_whatsapp').notNull(),
  village: text('village').notNull(),
  subdistrict: text('subdistrict').notNull(),
  regency: text('regency').notNull(),
  detailedAddress: text('detailed_address').notNull(),
  conditionDescription: text('condition_description').notNull(),
  targetAmount: numeric('target_amount').notNull(),
  programData: json('program_data'),

  truthConsent: boolean('truth_consent')
    .default(false)
    .notNull(),

  truthConsentAt: timestamp('truth_consent_at'),

  status: assistanceApplicationStatusEnum('status')
    .default('DRAFT')
    .notNull(),

  reviewNote: text('review_note'),

  reviewedBy: uuid('reviewed_by')
    .references(() => users.id, { onDelete: 'set null' }),

  submittedAt: timestamp('submitted_at'),
  reviewedAt: timestamp('reviewed_at'),

  approvedAmount: numeric('approved_amount'),
  operationalAmount: numeric('operational_amount'),
  scheduledAt: timestamp('scheduled_at'),
  completedAt: timestamp('completed_at'),

  createdAt: timestamp('created_at')
    .defaultNow()
    .notNull(),

  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull(),
}, (table) => [
  index('assistance_applications_applicant_updated_idx')
    .on(
      table.applicantId,
      table.updatedAt.desc(),
    ),
  index('assistance_applications_program_updated_idx')
    .on(
      table.programId,
      table.updatedAt.desc(),
    ),
]);

export const assistanceApplicationPhotos = pgTable('assistance_application_photos', {
  id: uuid('id').defaultRandom().primaryKey(),

  applicationId: uuid('application_id')
    .references(() => assistanceApplications.id, { onDelete: 'cascade' })
    .notNull(),

  imageUrl: text('image_url').notNull(),
  storagePath: text('storage_path'),

  sortOrder: integer('sort_order')
    .default(0)
    .notNull(),

  createdAt: timestamp('created_at')
    .defaultNow()
    .notNull(),
}, (table) => [
  index('assistance_application_photos_application_sort_idx')
    .on(
      table.applicationId,
      table.sortOrder,
    ),
]);

export const campaigns = pgTable('campaigns', {
  id: uuid('id').defaultRandom().primaryKey(),
  applicationId: uuid('application_id')
    .references(() => assistanceApplications.id, { onDelete: 'restrict' })
    .unique()
    .notNull(),
  programId: uuid('program_id')
    .references(() => programs.id, { onDelete: 'restrict' })
    .notNull(),
  slug: text('slug').unique().notNull(),
  title: text('title').notNull(),
  summary: text('summary').default('').notNull(),
  story: text('story').default('').notNull(),
  beneficiaryDisplayName: text('beneficiary_display_name'),
  publicLocation: text('public_location'),
  targetAmount: numeric('target_amount').notNull(),
  coverPhotoId: uuid('cover_photo_id')
    .references(() => assistanceApplicationPhotos.id, { onDelete: 'set null' }),
  status: campaignStatusEnum('status')
    .default('DRAFT')
    .notNull(),
  createdBy: uuid('created_by')
    .references(() => users.id, { onDelete: 'restrict' })
    .notNull(),
  updatedBy: uuid('updated_by')
    .references(() => users.id, { onDelete: 'restrict' })
    .notNull(),
  activatedAt: timestamp('activated_at'),
  completedAt: timestamp('completed_at'),
  createdAt: timestamp('created_at')
    .defaultNow()
    .notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .notNull(),
});

export const financialTransactions = pgTable('financial_transactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  receiptNumber: text('receipt_number')
    .default(
      sql`'RS-KAS-' || lpad(nextval('financial_transaction_receipt_seq')::text, 6, '0')`,
    )
    .notNull(),
  type: trxTypeEnum('type').notNull(),
  category: financialTransactionCategoryEnum('category').notNull(),
  amount: numeric('amount').notNull(),
  date: timestamp('date').notNull(),
  description: text('description').notNull(),
  programId: uuid('program_id').references(() => programs.id),
  campaignId: uuid('campaign_id').references(() => campaigns.id),
  donationId: uuid('donation_id')
    .references(() => donations.id)
    .unique(),
  userId: uuid('user_id').references(() => users.id).notNull(),
  donorName: text('donor_name'),
  isAnonymous: boolean('is_anonymous').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  deletedAt: timestamp('deleted_at'),
}, (table) => [
  uniqueIndex('financial_transactions_receipt_number_unique')
    .on(table.receiptNumber),
  index('financial_transactions_campaign_deleted_date_idx')
    .on(
      table.campaignId,
      table.deletedAt,
      table.date.desc(),
      table.createdAt.desc(),
      table.id.desc(),
    ),
  index('financial_transactions_program_deleted_date_idx')
    .on(
      table.programId,
      table.deletedAt,
      table.date.desc(),
      table.createdAt.desc(),
      table.id.desc(),
    ),
  index('financial_transactions_active_date_created_idx')
    .on(
      table.date.desc(),
      table.createdAt.desc(),
      table.id.desc(),
    )
    .where(sql`${table.deletedAt} IS NULL`),
]);

export const activities = pgTable('activities', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').unique().notNull(),
  date: timestamp('date').notNull(),
  location: text('location'),
  description: text('description'),
  imageUrl: text('image_url'),
  imageAlt: text('image_alt'),
  imageCaption: text('image_caption'),
  tiktokUrl: text('tiktok_url'),
  programId: uuid('program_id').references(() => programs.id),
  isPublished: boolean('is_published').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  archivedAt: timestamp('archived_at'),
});

export const articles = pgTable('articles', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  slug: text('slug').unique().notNull(),
  content: text('content').notNull(),
  excerpt: text('excerpt'),
  imageUrl: text('image_url'),
  imageAlt: text('image_alt'),
  imageCaption: text('image_caption'),
  metaTitle: text('meta_title'),
  metaDescription: text('meta_description'),
  authorId: uuid('author_id').references(() => users.id).notNull(),
  programId: uuid('program_id')
    .references(() => programs.id, { onDelete: 'set null' }),
  status: articleStatusEnum('status').default('DRAFT').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
  publishedAt: timestamp('published_at'),
  scheduledAt: timestamp('scheduled_at'),
  archivedAt: timestamp('archived_at'),
}, (table) => [
  index('articles_program_id_idx')
    .on(table.programId),
]);

export const donations = pgTable('donations', {
  id: uuid('id').defaultRandom().primaryKey(),
  donorName: text('donor_name').notNull(),
  amount: numeric('amount').notNull(),
  programId: uuid('program_id').references(() => programs.id),
  campaignId: uuid('campaign_id').references(() => campaigns.id),
  status: donationStatusEnum('status').default('PENDING').notNull(),
  paymentMethod: text('payment_method'),
  proofImage: text('proof_image'),

  notificationCapabilityHash:
    text('notification_capability_hash'),

  notificationCapabilityCreatedAt:
    timestamp('notification_capability_created_at'),

  reviewNote: text('review_note'),

  reviewedBy: uuid('reviewed_by')
    .references(() => users.id, { onDelete: 'set null' }),

  reviewedAt: timestamp('reviewed_at'),

  isAnonymous: boolean('is_anonymous').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  uniqueIndex(
    'donations_notification_capability_hash_unique',
  )
    .on(
      table.notificationCapabilityHash,
    )
    .where(
      sql`${table.notificationCapabilityHash} IS NOT NULL`,
    ),
]);

export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id')
      .defaultRandom()
      .primaryKey(),

    userId: uuid('user_id')
      .references(
        () => users.id,
        {
          onDelete: 'cascade',
        },
      )
      .notNull(),

    type: text('type')
      .notNull(),

    title: text('title')
      .notNull(),

    body: text('body')
      .notNull(),

    targetUrl:
      text('target_url'),

    dedupeKey:
      text('dedupe_key'),

    readAt:
      timestamp('read_at'),

    createdAt:
      timestamp('created_at')
        .defaultNow()
        .notNull(),
  },
  (table) => [
    uniqueIndex(
      'notifications_user_dedupe_key_unique',
    )
      .on(
        table.userId,
        table.dedupeKey,
      )
      .where(
        sql`${table.dedupeKey} IS NOT NULL`,
      ),

    index(
      'notifications_user_created_idx',
    ).on(
      table.userId,
      table.createdAt.desc(),
      table.id.desc(),
    ),

    index(
      'notifications_user_unread_created_idx',
    )
      .on(
        table.userId,
        table.createdAt.desc(),
      )
      .where(
        sql`${table.readAt} IS NULL`,
      ),
  ],
);

export const pushSubscriptions = pgTable(
  'push_subscriptions',
  {
    id: uuid('id')
      .defaultRandom()
      .primaryKey(),

    userId: uuid('user_id')
      .references(
        () => users.id,
        {
          onDelete: 'cascade',
        },
      ),

    endpointHash:
      text('endpoint_hash')
        .notNull(),

    endpoint:
      text('endpoint')
        .notNull(),

    p256dh:
      text('p256dh')
        .notNull(),

    auth:
      text('auth')
        .notNull(),

    isActive:
      boolean('is_active')
        .default(true)
        .notNull(),

    failureCount:
      integer('failure_count')
        .default(0)
        .notNull(),

    lastSuccessAt:
      timestamp('last_success_at'),

    lastFailureAt:
      timestamp('last_failure_at'),

    createdAt:
      timestamp('created_at')
        .defaultNow()
        .notNull(),

    updatedAt:
      timestamp('updated_at')
        .defaultNow()
        .notNull(),
  },
  (table) => [
    uniqueIndex(
      'push_subscriptions_endpoint_hash_unique',
    ).on(
      table.endpointHash,
    ),

    index(
      'push_subscriptions_user_active_idx',
    ).on(
      table.userId,
      table.isActive,
      table.updatedAt.desc(),
    ),
  ],
);

export const donationPushSubscriptions =
  pgTable(
    'donation_push_subscriptions',
    {
      id: uuid('id')
        .defaultRandom()
        .primaryKey(),

      donationId:
        uuid('donation_id')
          .references(
            () => donations.id,
            {
              onDelete:
                'cascade',
            },
          )
          .notNull(),

      pushSubscriptionId:
        uuid(
          'push_subscription_id',
        )
          .references(
            () =>
              pushSubscriptions.id,
            {
              onDelete:
                'cascade',
            },
          )
          .notNull(),

      createdAt:
        timestamp('created_at')
          .defaultNow()
          .notNull(),
    },
    (table) => [
      uniqueIndex(
        'donation_push_subscriptions_donation_subscription_unique',
      ).on(
        table.donationId,
        table.pushSubscriptionId,
      ),

      index(
        'donation_push_subscriptions_subscription_idx',
      ).on(
        table.pushSubscriptionId,
      ),
    ],
  );
export const gallery = pgTable('gallery', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title'),
  description: text('description'),
  imageUrl: text('image_url'),
  videoUrl: text('video_url'),
  isPublished: boolean('is_published').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: uuid('id').defaultRandom().primaryKey(),
  userId: uuid('user_id')
    .references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(), // CREATE, UPDATE, DELETE, PUBLISH, LOGIN
  tableName: text('table_name').notNull(),
  recordId: text('record_id'),
  oldData: json('old_data'),
  newData: json('new_data'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const settings = pgTable('settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  key: text('key').unique().notNull(),
  value: text('value').notNull(),
  description: text('description'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const rateLimitBuckets = pgTable(
  'rate_limit_buckets',
  {
    keyHash: text('key_hash')
      .primaryKey(),

    count: integer('count')
      .default(0)
      .notNull(),

    expiresAt: timestamp(
      'expires_at',
      {
        withTimezone: true,
      },
    ).notNull(),

    updatedAt: timestamp(
      'updated_at',
      {
        withTimezone: true,
      },
    )
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index(
      'rate_limit_buckets_expires_at_idx',
    ).on(
      table.expiresAt,
    ),
  ],
);
