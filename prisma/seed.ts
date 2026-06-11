import { PrismaClient, Role, PostStatus, Platform } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding database...");

  // Clean existing data
  await prisma.keywordMention.deleteMany({});
  await prisma.inboxMessage.deleteMany({});
  await prisma.inboxThread.deleteMany({});
  await prisma.approvalLog.deleteMany({});
  await prisma.post.deleteMany({});
  await prisma.socialProfile.deleteMany({});
  await prisma.workspaceMember.deleteMany({});
  await prisma.workspace.deleteMany({});
  await prisma.user.deleteMany({});

  // Hash password
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 1. Create Users
  const adminUser = await prisma.user.create({
    data: {
      name: "Alex Administrator",
      email: "admin@brandflow.com",
      password: hashedPassword,
    },
  });

  const memberUser = await prisma.user.create({
    data: {
      name: "Morgan Member",
      email: "member@brandflow.com",
      password: hashedPassword,
    },
  });

  const clientUser = await prisma.user.create({
    data: {
      name: "Chris Client",
      email: "client@brandflow.com",
      password: hashedPassword,
    },
  });

  console.log("Users created:", { adminUser: adminUser.email, memberUser: memberUser.email, clientUser: clientUser.email });

  // 2. Create Workspaces
  const acmeWorkspace = await prisma.workspace.create({
    data: {
      name: "Acme Corp Brand",
    },
  });

  const personalWorkspace = await prisma.workspace.create({
    data: {
      name: "Personal Workspace",
    },
  });

  console.log("Workspaces created:", { acmeWorkspace: acmeWorkspace.name, personalWorkspace: personalWorkspace.name });

  // 3. Create Workspace Memberships
  await prisma.workspaceMember.createMany({
    data: [
      { workspaceId: acmeWorkspace.id, userId: adminUser.id, role: Role.ADMIN },
      { workspaceId: acmeWorkspace.id, userId: memberUser.id, role: Role.MEMBER },
      { workspaceId: acmeWorkspace.id, userId: clientUser.id, role: Role.CLIENT },
      { workspaceId: personalWorkspace.id, userId: adminUser.id, role: Role.ADMIN },
    ],
  });

  // 4. Create Social Profiles
  const facebookProfile = await prisma.socialProfile.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.FACEBOOK,
      name: "Acme Corporation Facebook",
      handle: "@acmecorp",
      avatarUrl: "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?w=150&auto=format&fit=crop&q=80",
    },
  });

  const instagramProfile = await prisma.socialProfile.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.INSTAGRAM,
      name: "Acme Corp Instagram",
      handle: "@acme_instagram",
      avatarUrl: "https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?w=150&auto=format&fit=crop&q=80",
    },
  });

  const twitterProfile = await prisma.socialProfile.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.TWITTER,
      name: "Acme Corp X",
      handle: "@acme_x",
      avatarUrl: "https://images.unsplash.com/photo-1611605698335-8b15d27e03f9?w=150&auto=format&fit=crop&q=80",
    },
  });

  const linkedinProfile = await prisma.socialProfile.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.LINKEDIN,
      name: "Acme Corp LinkedIn",
      handle: "acme-corp",
      avatarUrl: "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?w=150&auto=format&fit=crop&q=80",
    },
  });

  // Connect standard profile to personal workspace
  await prisma.socialProfile.create({
    data: {
      workspaceId: personalWorkspace.id,
      platform: Platform.TWITTER,
      name: "Alex Personal",
      handle: "@alex_personal",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    },
  });

  console.log("Social Profiles created.");

  // 5. Create Posts
  const dateOffset = (days: number, hours = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + days);
    d.setHours(d.getHours() + hours);
    return d;
  };

  const post1 = await prisma.post.create({
    data: {
      workspaceId: acmeWorkspace.id,
      creatorId: memberUser.id,
      content: "🚀 We are thrilled to announce the launch of BrandFlow! Streamline your social media planning, approvals, and metrics today! #saas #socialmedia",
      mediaUrls: ["https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=80"],
      status: PostStatus.PUBLISHED,
      publishedAt: dateOffset(-2),
      profiles: { connect: [{ id: facebookProfile.id }, { id: linkedinProfile.id }] },
    },
  });

  const post2 = await prisma.post.create({
    data: {
      workspaceId: acmeWorkspace.id,
      creatorId: memberUser.id,
      content: "🎨 Need design inspiration? Our latest blog post covers 10 tips to create stunning visual mockups that convert. Link in bio! 💻✨",
      mediaUrls: ["https://images.unsplash.com/photo-1542744094-3a31f103e35f?w=600&auto=format&fit=crop&q=80"],
      status: PostStatus.SCHEDULED,
      scheduledAt: dateOffset(1, 4),
      profiles: { connect: [{ id: instagramProfile.id }] },
    },
  });

  const post3 = await prisma.post.create({
    data: {
      workspaceId: acmeWorkspace.id,
      creatorId: memberUser.id,
      content: "Do you prefer scheduled posts or real-time publishing? Let us know in the replies! 💬👇",
      status: PostStatus.PENDING_APPROVAL,
      scheduledAt: dateOffset(2, 2),
      profiles: { connect: [{ id: twitterProfile.id }] },
    },
  });

  const post4 = await prisma.post.create({
    data: {
      workspaceId: acmeWorkspace.id,
      creatorId: adminUser.id,
      content: "⚡️ Work smarter, not harder. Automation is key in 2026. Here's how we saved 12 hours a week using brand queues.",
      status: PostStatus.DRAFT,
      profiles: { connect: [{ id: linkedinProfile.id }] },
    },
  });

  const post5 = await prisma.post.create({
    data: {
      workspaceId: acmeWorkspace.id,
      creatorId: memberUser.id,
      content: "This post failed to deliver because of an expired credential key. Troubleshooting social tokens takes 5 seconds on our new dashboard.",
      status: PostStatus.FAILED,
      errorReason: "API Token Expired: Please re-authenticate your Facebook page connection.",
      profiles: { connect: [{ id: facebookProfile.id }] },
    },
  });

  console.log("Posts created:", { post1: post1.id, post2: post2.id, post3: post3.id });

  // 6. Approval Log
  await prisma.approvalLog.create({
    data: {
      postId: post3.id,
      userId: clientUser.id,
      action: "REJECT",
      comment: "Let's change the wording to 'Do you plan your posts or write them live?'. Feels slightly more engaging.",
    },
  });

  // 7. Inbox Threads & Messages
  const thread1 = await prisma.inboxThread.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.FACEBOOK,
      senderName: "Sarah Connor",
      senderHandle: "@sarahconnor",
      senderAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
      lastMessage: "Hi, I had a question about your pricing tiers.",
    },
  });

  await prisma.inboxMessage.createMany({
    data: [
      { threadId: thread1.id, sender: "CUSTOMER", content: "Hello! I saw your post. Do you offer custom pricing for small teams?" },
      { threadId: thread1.id, sender: "USER", content: "Hi Sarah! Yes, we do. Our team plan starts at $29/mo but we can customize it." },
      { threadId: thread1.id, sender: "CUSTOMER", content: "Hi, I had a question about your pricing tiers." },
    ],
  });

  const thread2 = await prisma.inboxThread.create({
    data: {
      workspaceId: acmeWorkspace.id,
      platform: Platform.TWITTER,
      senderName: "John Doe",
      senderHandle: "@johndoe_dev",
      senderAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      lastMessage: "Your tool is amazing! The calendar is super smooth.",
    },
  });

  await prisma.inboxMessage.createMany({
    data: [
      { threadId: thread2.id, sender: "CUSTOMER", content: "Your tool is amazing! The calendar is super smooth." },
    ],
  });

  console.log("Inbox conversations created.");

  // 8. Keyword Mentions
  await prisma.keywordMention.createMany({
    data: [
      {
        workspaceId: acmeWorkspace.id,
        keyword: "BrandFlow",
        source: "Twitter",
        title: "Mentions of BrandFlow calendar",
        snippet: "Testing out the new BrandFlow scheduler today. The visual approval pipeline is a total game changer for agencies.",
        sentiment: "POSITIVE",
        url: "https://twitter.com/johndoe_dev/status/123",
        publishedAt: dateOffset(-1),
      },
      {
        workspaceId: acmeWorkspace.id,
        keyword: "BrandFlow",
        source: "Web",
        title: "ProductHunt Reviews",
        snippet: "BrandFlow launched! It has simple UI and Neon DB backends. Definitely worth looking at for automated client approvals.",
        sentiment: "POSITIVE",
        url: "https://producthunt.com/posts/brandflow",
        publishedAt: dateOffset(-1, -4),
      },
      {
        workspaceId: acmeWorkspace.id,
        keyword: "BrandFlow",
        source: "Reddit",
        title: "r/SaaS discussion",
        snippet: "Is BrandFlow an alternative to RADAAR? It looks clean but I'm curious if they support Pinterest publishing.",
        sentiment: "NEUTRAL",
        url: "https://reddit.com/r/saas/comments/xyz",
        publishedAt: dateOffset(-3),
      },
      {
        workspaceId: acmeWorkspace.id,
        keyword: "BrandFlow",
        source: "Twitter",
        title: "Bug reports",
        snippet: "Had a small issue connecting my LinkedIn page. Hopefully the BrandFlow dev team can look at token lifetimes.",
        sentiment: "NEGATIVE",
        url: "https://twitter.com/buggy_user/status/456",
        publishedAt: dateOffset(-4),
      },
    ],
  });

  console.log("Keyword mentions seeded.");
  console.log("Database seed completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
