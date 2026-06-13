/**
 * create-blogs.mjs
 * Creates 5 blog posts in Strapi for the Quinta project.
 * Run: node scripts/create-blogs.mjs
 */

const TOKEN = "4107877c6e9edc4c616bd994e3f3a921b8edfbec68ab73f38c19faeeebf9819fb7dd216f3010dd80d685907369ad67ca03f34cc55f6e2e69d5ef0c28a25ebbb8c11fd826497274e889c4b08b468991355fac413915032eeb23a90b5f2648d6b1683d25b9ba45787f906d8c53955e5eaeefc31515d4f46b01ff545a47ad3e5def";
const API = "http://178.128.114.197:1341";

// ─── Block helpers ───────────────────────────────────────────────────────────
const p  = (text) => ({ type: "paragraph", children: [{ type: "text", text }] });
const h2 = (text) => ({ type: "heading", level: 2, children: [{ type: "text", text }] });
const h3 = (text) => ({ type: "heading", level: 3, children: [{ type: "text", text }] });
const ul = (...items) => ({
  type: "list", format: "unordered",
  children: items.map((t) => ({ type: "list-item", children: [{ type: "text", text: t }] })),
});

// ─── Blog posts ──────────────────────────────────────────────────────────────
const posts = [
  {
    title: "How QR Code Ordering is Transforming the Restaurant Industry",
    slug: "how-qr-code-ordering-is-transforming-restaurants",
    excerpt: "The paper menu is fading. Discover how QR code ordering is reshaping guest experiences, cutting costs, and helping restaurants serve faster and smarter.",
    meta_title: "How QR Code Ordering Transforms Restaurants | Quinta",
    meta_description: "Explore how QR code ordering technology is changing the restaurant industry — reducing wait times, cutting printing costs, and improving guest satisfaction.",
    cover: 8,
    content: [
      p("The humble paper menu has served restaurants faithfully for over a century. But in the last few years, a quiet revolution has been unfolding across dining rooms worldwide — one QR code at a time."),
      h2("The Problem with Traditional Menus"),
      p("Paper menus are expensive to print, tedious to update, and impossible to personalise. Every time a dish sells out, prices change, or a seasonal special arrives, someone has to reprint hundreds of sheets. Multiply that by every menu update across a year and the cost adds up fast."),
      p("Beyond cost, paper menus slow down table turns. Guests wait for menus. They wait for servers to take orders. They wait for bills. QR ordering eliminates every one of those waits."),
      h2("What QR Code Ordering Actually Looks Like"),
      p("A customer sits down, scans a small QR code on the table with their phone camera, and the menu appears instantly — no app to download, no account to create. They browse, customise their order, and submit it directly to the kitchen. Payment happens right there at the table."),
      p("For the restaurant, the order appears live on the kitchen display and the admin dashboard the moment it is placed. No tickets lost in transit. No mishearing. No delay."),
      h2("The Numbers That Matter"),
      ul(
        "Restaurants using digital ordering report up to 20% higher average order values — guests explore the menu more and add extras without feeling rushed",
        "Table turn times drop by an average of 7 minutes when ordering and payment are self-serve",
        "Menu printing costs drop to zero — update prices or photos in seconds from any device",
        "Order errors caused by miscommunication fall significantly when customers enter their own orders"
      ),
      h2("Why Now Is the Right Time"),
      p("Smartphone camera QR scanning is now built into iOS and Android by default — no extra app required. Guests are already comfortable scanning QR codes after years of ubiquitous use. The friction that held QR menus back in earlier years is gone."),
      h2("Where Quinta Fits In"),
      p("Quinta was built from the ground up for exactly this shift. It gives every restaurant a complete QR ordering system with live kitchen display, real-time analytics, WhatsApp notifications, and beautiful branded menus. No technical knowledge required, and live in under 30 minutes."),
      p("The restaurant industry is changing. The question is not whether to adopt digital ordering, but how soon."),
    ],
  },
  {
    title: "5 Ways Quinta Makes Your Restaurant Run More Efficiently",
    slug: "5-ways-quinta-makes-your-restaurant-more-efficient",
    excerpt: "From live order tracking to AI-powered insights, here are five concrete ways Quinta removes friction from daily restaurant operations and helps your team focus on hospitality.",
    meta_title: "5 Ways Quinta Improves Restaurant Efficiency | Quinta",
    meta_description: "Discover five practical ways Quinta helps restaurants run smoother — live orders, WhatsApp alerts, smart analytics, digital menus, and instant QR table management.",
    cover: 9,
    content: [
      p("Running a restaurant is a constant balancing act. Staff shortages, unpredictable rushes, order errors, and communication breakdowns all chip away at the guest experience. Quinta was designed to remove the friction at every one of these pressure points."),
      h2("1. Live Orders, Zero Guesswork"),
      p("The moment a guest places an order it appears instantly on your live orders dashboard and kitchen display. Staff see every item, variant, extra, and kitchen note without a ticket being written or a word being spoken."),
      p("Orders move through four clear stages: Pending, Preparing, Ready, and Delivered. Everyone on the floor and in the kitchen always knows exactly where each table stands."),
      h2("2. WhatsApp Notifications for Every Order"),
      p("Email is slow. Pulling out a laptop is slower. Quinta connects your restaurant to WhatsApp so that every new order triggers an instant notification to the kitchen — order number, table, items, and total, right in their pocket."),
      p("Setup takes two minutes: connect your WhatsApp account on the WhatsApp page in your dashboard, add your phone number in Settings, and you are live."),
      h2("3. AI Insights That Surface What the Data Hides"),
      p("Your order history contains patterns you would never spot manually. Quinta analyses 14 days of real order data and surfaces three targeted insights every hour — which items are gaining momentum, which are quietly declining, what your peak hours look like, and how revenue is trending."),
      p("Each insight is tagged as an opportunity, a warning, or a tip, so you know exactly what to act on."),
      h2("4. A Menu You Can Update in Seconds"),
      p("Sold out of today's special? Tap the sold-out toggle. Changing a price? Edit it inline and save. Adding a seasonal dish? Create it, upload a photo, and it is live immediately. No print run. No waiting."),
      p("Every image uploaded through Quinta is automatically enhanced — sharpened, colour-corrected, and converted to optimised WebP — so even a phone photo looks great on the menu."),
      h2("5. Table and QR Management in One Place"),
      p("Add tables, assign them to areas, generate QR codes, download them as branded PNGs, or print them directly from the browser with your restaurant logo and colour scheme — all from the Tables page."),
      p("Everything in Quinta is built for the speed and unpredictability of real restaurant service. Less time managing systems means more time delivering hospitality."),
    ],
  },
  {
    title: "Understanding Your Restaurant Analytics: Turning Data into Decisions",
    slug: "understanding-restaurant-analytics-data-into-decisions",
    excerpt: "Your orders contain a goldmine of information about your guests and your business. Here is how to read your analytics dashboard and turn the numbers into actions that grow your restaurant.",
    meta_title: "Restaurant Analytics Guide: Data into Decisions | Quinta",
    meta_description: "Learn how to use Quinta's analytics dashboard to track revenue, identify top-selling dishes, spot trends, and use AI insights to make smarter restaurant decisions.",
    cover: 10,
    content: [
      p("Most restaurant owners make decisions based on gut instinct and memory. With Quinta analytics, you replace guesses with data."),
      h2("The Four KPIs That Matter Most"),
      h3("Total Revenue"),
      p("The cleanest measure of your restaurant's health. Track it daily, weekly, and monthly. Look for the trend, not just the number — a dip on Tuesday might be normal, but three consecutive down weeks signals something to investigate."),
      h3("Order Count"),
      p("Tracks volume separately from value. If revenue is up but order count is flat, your average ticket is growing — a great sign. If order count is up but revenue is flat, guests might be ordering conservatively. That is a menu engineering opportunity."),
      h3("Average Ticket"),
      p("Total revenue divided by number of orders. A well-placed extra, a thoughtfully priced combo, or a dessert prompt at the right moment can raise average ticket by a few dollars without adding a single new customer."),
      h3("Repeat Rate"),
      p("The percentage of orders placed by guests who have ordered before. High repeat rate means your guests love coming back. Low repeat rate means you are great at first visits but losing guests somewhere in the experience."),
      h2("Reading the Peak Hours Chart"),
      p("The hour-by-hour bar chart shows your actual order volume across the day. Use it to staff shifts correctly. If 12:00 to 13:30 is your peak window but your kitchen is understaffed until 13:00, you know exactly where to fix your rota."),
      h2("What the AI Insights Are Telling You"),
      p("Quinta analyses your last 14 days of orders and generates three insights:"),
      ul(
        "Opportunity — a dish or trend that represents untapped revenue potential",
        "Warning — a metric or item that is declining and needs attention",
        "Tip — a tactical suggestion based on your specific data patterns"
      ),
      p("The AI uses real numbers from your restaurant — not generic advice. When it says your weekend lunch revenue is up 18% but weekday dinner is down 12%, those figures come from your actual orders."),
      h2("Acting on What You Learn"),
      p("Analytics are only valuable if they change behaviour. Build a simple weekly habit: open the analytics dashboard every Monday morning, review the week-over-week KPIs, read the three AI insights, and pick one thing to test that week. Over a month, this habit compounds into meaningful improvements."),
    ],
  },
  {
    title: "Getting Started with Quinta: From Sign-Up to First Order in 30 Minutes",
    slug: "getting-started-with-quinta-setup-guide",
    excerpt: "A practical step-by-step guide to setting up Quinta for your restaurant — from creating your account and building your menu to printing your first QR codes and receiving your first order.",
    meta_title: "Quinta Setup Guide: First Order in 30 Minutes | Quinta",
    meta_description: "Step-by-step guide to setting up Quinta — create your restaurant profile, build your menu, generate QR codes, and receive your first digital order in under 30 minutes.",
    cover: 11,
    content: [
      p("Quinta is designed to get you live fast. No developers. No lengthy onboarding calls. Just a clear setup flow that takes most restaurants under 30 minutes from sign-up to first live order."),
      h2("Step 1 — Create Your Account (2 minutes)"),
      p("Go to the Quinta sign-up page and enter your name, email, and a password. Your account is created and confirmed instantly — no email verification delay."),
      h2("Step 2 — Set Up Your Restaurant Profile (5 minutes)"),
      p("After signing up, the onboarding flow guides you through your restaurant setup. Here you add:"),
      ul(
        "Your restaurant name — this appears on your digital menu and all receipts",
        "Your cuisine type and price range",
        "Your address and opening hours",
        "Your brand colour — used on QR code prints and your menu header",
        "Your logo — automatically enhanced and converted to WebP when you upload it"
      ),
      h2("Step 3 — Build Your Menu (10 minutes)"),
      p("Navigate to Menu in the sidebar. Start by creating your categories — Starters, Mains, Desserts, Drinks, or whatever structure suits your restaurant. Then add your items."),
      p("For each item you can set a name, description, price, dietary tags, preparation time, and calorie count. Upload a photo and it will be automatically enhanced for the best possible presentation on any screen."),
      p("Need variants? Add them directly on the item — Size: Small, Medium, Large, or Protein: Chicken, Beef, Tofu. Need extras? Add priced add-ons like extra sauce, a side salad, or a double shot."),
      h2("Step 4 — Create Your Tables and Print QR Codes (5 minutes)"),
      p("Go to Tables and add your tables — give each one a number, an area such as Inside, Outside, or Bar, and a seat count. Quinta automatically generates a unique QR code for each table."),
      p("Click any table to open its detail panel. From there you can download the QR code as a PNG or print a branded version directly from the browser — complete with your logo, brand colour, and table label."),
      h2("Step 5 — Go Live"),
      p("Make sure your restaurant is set to Open in Settings. Place a QR code on your first table, scan it with your phone to test the menu, add items to the cart, and place a test order."),
      p("You will see it appear immediately on your Live Orders dashboard. Move it through the stages to Delivered and you have just completed your first full Quinta order."),
      h2("What Comes Next"),
      p("Once you are live, explore the rest of the platform: set up WhatsApp notifications so orders hit your phone instantly, create promo codes for your launch week, add staff accounts for your kitchen team, and check your analytics after your first week of trading."),
    ],
  },
  {
    title: "The Art of the Digital Menu: How to Present Your Food to Drive Orders",
    slug: "art-of-digital-menu-food-presentation",
    excerpt: "Your digital menu is your most powerful sales tool. Learn how great photography, clear descriptions, and smart menu structure turn browsers into buyers and small orders into big ones.",
    meta_title: "Digital Menu Design: How to Present Food to Drive Orders | Quinta",
    meta_description: "Tips for building a high-converting digital menu — from food photography and item descriptions to category structure, upsells, and AI image enhancement.",
    cover: 12,
    content: [
      p("When a guest scans your QR code and your menu loads on their phone, you have roughly eight seconds to make them feel hungry and confident. Everything about how you present your food shapes what they order — and how much they spend."),
      h2("Photography is Everything"),
      p("Menus with photos generate significantly higher average order values than text-only menus. But bad photos are worse than no photos — a blurry, poorly lit dish image signals low quality before a guest has tasted a thing."),
      p("You do not need a professional photographer. A modern smartphone camera in good natural light is enough. Position the dish near a window, shoot from directly above or at a slight angle, and keep the background clean. Quinta automatically enhances every uploaded photo — sharpening details, boosting colour saturation slightly, and normalising brightness — so your shots always look their best on screen."),
      h2("Writing Descriptions That Sell"),
      p("A good menu description does two things: it tells the guest exactly what they are getting, and it makes them want it. Keep descriptions to two or three sentences. Lead with the most appealing element — the texture, the flavour, the origin of the ingredient."),
      ul(
        "Slow-roasted lamb shoulder, pomegranate molasses glaze, served with saffron rice and pickled cucumber — works",
        "Lamb with rice — does not work",
        "Our signature dish, made with love and care — says nothing, earns nothing"
      ),
      p("Include preparation time, calorie counts, and dietary tags. Guests with dietary needs scan for these markers immediately — making them easy to find builds trust and removes hesitation."),
      h2("Structure Your Menu to Guide the Eye"),
      p("The order of your categories matters. Most guests read a menu top to bottom, so lead with your strongest and most profitable items. Put your signature dishes first. Drinks and desserts at the end are expected — guests will scroll to find them."),
      p("Keep category names simple and clear. Small Plates works better than Chef's Artisanal Bites. Clarity converts."),
      h2("Use Variants and Extras Strategically"),
      p("Variants and extras are not just operational tools — they are revenue tools. A small extra on every other order adds up to meaningful revenue over a week."),
      p("Keep extras short and relevant. Three well-chosen extras convert far better than a list of ten. If a guest has to think too hard, they skip it entirely."),
      h2("Keep It Current"),
      p("A digital menu is only as good as its accuracy. If a dish is sold out, mark it immediately — a guest who orders something unavailable and has to be told by a server loses trust in the whole experience. Use the sold-out toggle in Quinta to hide items instantly. Your menu should always reflect exactly what you can deliver right now."),
    ],
  },
];

// ─── Create post ─────────────────────────────────────────────────────────────
async function createPost(post) {
  const body = JSON.stringify({
    data: {
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      meta_title: post.meta_title,
      meta_description: post.meta_description,
      cover: post.cover,
      content: post.content,
      locale: "en",
    },
  });

  const res = await fetch(`${API}/api/blogs?status=published`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    },
    body,
  });

  const json = await res.json();
  if (!res.ok) throw new Error(JSON.stringify(json).slice(0, 400));
  return json.data;
}

// ─── Run ─────────────────────────────────────────────────────────────────────
(async () => {
  console.log("\n  Creating Quinta blog posts in Strapi…\n");
  for (const post of posts) {
    try {
      const data = await createPost(post);
      console.log(`  ✓  [${data.id}] ${post.title}`);
    } catch (e) {
      console.error(`  ✗  ${post.title}\n     ${e.message}`);
    }
  }
  console.log("\n  Done.\n");
})();
