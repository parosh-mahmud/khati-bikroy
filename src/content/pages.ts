import { delivery, FREE_DELIVERY, FREE_SHIPPING_THRESHOLD, site } from "@/lib/site";

type Block = { h?: string; p?: string; list?: string[] };
export type InfoPage = { title: string; titleEn: string; blocks: Block[] };

/** Static content pages, served at /<slug>. Edit text here. */
export const infoPages: Record<string, InfoPage> = {
  "about-us": {
    title: "আমাদের সম্পর্কে",
    titleEn: "About Us",
    blocks: [
      {
        p: `${site.nameBn} (${site.nameEn}) শুরু হয়েছে একটি সহজ বিশ্বাস থেকে — শহরের মানুষও যেন গ্রামের খাঁটি স্বাদ পায়, আর গ্রামের উৎপাদক পান ন্যায্য দাম।`,
      },
      { h: "আমরা কী করি", p: "গ্রামের জেলে, খামারি আর কৃষকদের কাছ থেকে আমরা সরাসরি মাছ, হাঁস-মুরগি, দুধ, ডিম ও সরিষার তেল সংগ্রহ করি। কোনো মধ্যস্বত্বভোগী নেই, কোনো ভেজাল নেই।" },
      {
        h: "আমাদের প্রতিশ্রুতি",
        list: [
          "প্রতিটি পণ্যের উৎস জানানো হয়",
          "কোনো কেমিক্যাল, রং বা প্রিজারভেটিভ নয়",
          "পণ্য হাতে দেখে নিয়ে মূল্য পরিশোধ",
          "মান নিয়ে সন্দেহ হলে ফেরত",
        ],
      },
    ],
  },
  "contact-us": {
    title: "যোগাযোগ",
    titleEn: "Contact Us",
    blocks: [
      { p: "যেকোনো প্রশ্ন, অর্ডার বা পরামর্শের জন্য আমাদের সাথে যোগাযোগ করুন। সকাল ৯টা থেকে রাত ১০টা পর্যন্ত আমরা আছি।" },
      { list: [`ফোন: ${site.phone}`, `হোয়াটসঅ্যাপ: +${site.whatsapp}`, `ঠিকানা: ${site.address}`, `ওয়েবসাইট: ${site.domain}`] },
    ],
  },
  "how-to-order": {
    title: "কিভাবে অর্ডার করবেন",
    titleEn: "How to Order",
    blocks: [
      {
        list: [
          "পছন্দের পণ্যের পেজে গিয়ে সাইজ ও পরিমাণ বেছে নিন।",
          "“অর্ডার করুন” চাপুন, অথবা কার্টে যোগ করে চেকআউট করুন।",
          "নাম, মোবাইল নম্বর ও ঠিকানা দিন — কোনো অ্যাকাউন্ট লাগবে না।",
          "অর্ডার নিশ্চিত করতে আমরা আপনাকে ফোন করব।",
          "পণ্য হাতে পেয়ে দেখে মূল্য পরিশোধ করুন।",
        ],
      },
      { p: "ফোনে বা হোয়াটসঅ্যাপেও সরাসরি অর্ডার করা যায়।" },
    ],
  },
  faq: {
    title: "সাধারণ প্রশ্ন",
    titleEn: "FAQ",
    blocks: [
      { h: "পণ্য খাঁটি কিনা কীভাবে বুঝব?", p: "আমরা প্রতিটি পণ্যের উৎস জানাই এবং ডেলিভারির সময় পণ্য দেখে নেওয়ার সুযোগ দিই। সন্তুষ্ট না হলে ফেরত দিতে পারবেন।" },
      { h: "ডেলিভারি কত দিনে পাব?", p: `${delivery.INSIDE_JASHORE.labelBn} ${delivery.INSIDE_JASHORE.days}, ${delivery.OUTSIDE_JASHORE.labelBn} ${delivery.OUTSIDE_JASHORE.days}।` },
      { h: "অগ্রিম টাকা দিতে হবে?", p: "না। সব অর্ডার ক্যাশ অন ডেলিভারি।" },
      { h: "অর্ডারের অবস্থা কীভাবে জানব?", p: "“অর্ডার ট্র্যাক করুন” পেজে অর্ডার নম্বর ও মোবাইল নম্বর দিয়ে দেখতে পারবেন।" },
    ],
  },
  "shipping-policy": {
    title: "ডেলিভারি নীতি",
    titleEn: "Shipping Policy",
    blocks: [
      {
        list: [
          ...(FREE_DELIVERY
            ? [
                "সব অর্ডারে সারাদেশে ডেলিভারি ফ্রি",
                `${delivery.INSIDE_JASHORE.labelBn}: ${delivery.INSIDE_JASHORE.days}`,
                `${delivery.OUTSIDE_JASHORE.labelBn}: ${delivery.OUTSIDE_JASHORE.days}`,
              ]
            : [
                `${delivery.INSIDE_JASHORE.labelBn}: ৳${delivery.INSIDE_JASHORE.charge}, ${delivery.INSIDE_JASHORE.days}`,
                `${delivery.OUTSIDE_JASHORE.labelBn}: ৳${delivery.OUTSIDE_JASHORE.charge}, ${delivery.OUTSIDE_JASHORE.days}`,
                `৳${FREE_SHIPPING_THRESHOLD} বা তার বেশি অর্ডারে ডেলিভারি ফ্রি`,
              ]),
          "মাছ, মাংস, দুধ ও ডিম পচনশীল — তাই এগুলোর ডেলিভারির সময় ফোনে জানিয়ে দেওয়া হয়",
        ],
      },
    ],
  },
  "refund-policy": {
    title: "রিটার্ন ও রিফান্ড নীতি",
    titleEn: "Refund & Return Policy",
    blocks: [
      { p: "ডেলিভারির সময় পণ্য দেখে নিন। ভাঙা, নষ্ট বা ভুল পণ্য পেলে ডেলিভারিম্যানের কাছেই ফেরত দিন — কোনো মূল্য দিতে হবে না।" },
      { p: "পরে কোনো সমস্যা ধরা পড়লে ৩ দিনের মধ্যে ছবিসহ জানান। যাচাই করে পণ্য বদলে দেওয়া হবে বা টাকা ফেরত দেওয়া হবে।" },
    ],
  },
  "privacy-policy": {
    title: "প্রাইভেসি পলিসি",
    titleEn: "Privacy Policy",
    blocks: [
      { p: "অর্ডার ডেলিভারির জন্য আমরা শুধু আপনার নাম, মোবাইল নম্বর ও ঠিকানা সংগ্রহ করি। এই তথ্য কুরিয়ার পার্টনার ছাড়া অন্য কারো সাথে শেয়ার করা হয় না।" },
      { p: "নিউজলেটারে দেওয়া ইমেইল যেকোনো সময় আনসাবস্ক্রাইব করা যায়।" },
    ],
  },
  "terms-and-conditions": {
    title: "শর্তাবলী",
    titleEn: "Terms & Conditions",
    blocks: [
      {
        list: [
          "পণ্যের দাম ও স্টক পরিবর্তন হতে পারে; অর্ডার নিশ্চিতকরণের সময়ের দাম প্রযোজ্য।",
          "প্রাকৃতিক পণ্য হওয়ায় রং, স্বাদ ও আকারে সামান্য ভিন্নতা থাকতে পারে।",
          "ভুল তথ্য বা বারবার অর্ডার বাতিল করলে আমরা অর্ডার গ্রহণ না করার অধিকার রাখি।",
        ],
      },
    ],
  },
};
