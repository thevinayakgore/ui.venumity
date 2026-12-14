// registry/primitives.ts
import { createPrimitives } from "./factories";
import type { PrimitiveCategory } from "@/types/primitives";

export const PRIMITIVES: PrimitiveCategory[] = createPrimitives([
  // ─── ACTIONS ─────────────────────────────────────────────
  {
    category: "Actions",
    icon: "zap",
    subcategories: [
      {
        name: "Button",
        items: [
          { itemName: "Variants" },
          { itemName: "Sizes" },
          { itemName: "Custom Icon" },
          { itemName: "Icon Motion" },
          { itemName: "Scale Effect" },
          { itemName: "Bounce Effect" },
          { itemName: "Shimmer Effect" },
          { itemName: "Ripple Effect" },
        ],
        moreExamples: ["fill-outline-ripple-button", "delete-confirm-button"],
      },
    ],
  },

  // ─── CHARTS ───────────────────────────────────────────────
  {
    category: "Charts",
    icon: "bar-chart-3",
    subcategories: [
      {
        name: "Area Chart",
        thumbnail: "area-chart",
        items: [
          { itemName: "Line Area Chart" },
          { itemName: "Monotone Area Chart" },
          { itemName: "Gradient Area Chart" },
          { itemName: "Overlap Area Chart" },
          { itemName: "Stacked Area Chart" },
        ],
      },
      {
        name: "Bar Chart",
        thumbnail: "mixed-bar-chart",
        items: [
          { itemName: "Single Bar Chart" },
          { itemName: "Grouped Bar Chart" },
          { itemName: "Horizontal Bar Chart" },
          { itemName: "Mixed Bar Chart" },
          { itemName: "Stacked Bar Chart" },
        ],
      },
      {
        name: "Line Chart",
        thumbnail: "line-chart",
        items: [
          { itemName: "Natural Line Chart" },
          { itemName: "Linear Line Chart" },
          { itemName: "Step Line Chart" },
          { itemName: "Multiple Line Chart" },
          { itemName: "Dots Line Chart" },
          { itemName: "Label Line Chart" },
        ],
      },
      {
        name: "Pie Chart",
        thumbnail: "donut-pie-chart",
        items: [
          { itemName: "Standard Pie Chart" },
          { itemName: "Donut Pie Chart" },
        ],
      },
    ],
  },

  // ─── DATA DISPLAY ────────────────────────────────────────
  {
    category: "Data Display",
    icon: "database-zap",
    subcategories: [
      {
        name: "Accordion",
        items: [
          { itemName: "Single Minimal Accordion" },
          { itemName: "Minimal Separated Accordion" },
          { itemName: "Multiple Minimal Accordion" },
          { itemName: "Multiple Separated Accordion" },
          { itemName: "Nested Minimal Accordion" },
          { itemName: "Nested Separated Accordion" },
        ],
      },
      {
        name: "Attachment",
        items: [
          { itemName: "Status Attachment" },
          { itemName: "File Type Attachment" },
          { itemName: "Upload Attachment" },
          { itemName: "Removable Attachment" },
          { itemName: "Preview Attachment" },
        ],
      },
      {
        name: "Avatar",
        items: [
          { itemName: "Size Avatar" },
          { itemName: "Status Avatar" },
          { itemName: "Tone Avatar" },
          { itemName: "Group Avatar" },
          { itemName: "Tooltip Avatar" },
          { itemName: "Upload Avatar" },
          { itemName: "Animated Avatar" },
        ],
      },
      {
        name: "Badge",
        items: [
          { itemName: "Size Badge" },
          { itemName: "Variant Badge" },
          { itemName: "Tone Badge" },
          { itemName: "Icon Badge" },
          { itemName: "Shape Badge" },
          { itemName: "Pulse Status Badge" },
          { itemName: "System Status Badge" },
          { itemName: "Priority Badge" },
          { itemName: "Shiny Badge" },
          { itemName: "Interactive Badge" },
        ],
      },
      {
        name: "Calendar",
        thumbnail: "calendar",
        items: [
          { itemName: "Single Date & Events" },
          { itemName: "Multiple Dates" },
          { itemName: "Range & Booked Dates" },
          { itemName: "Reserved Range Dates" },
          { itemName: "Range Quick Presets" },
          { itemName: "Jump Today" },
          { itemName: "Business Days Only" },
          { itemName: "Locked Month & Year" },
          { itemName: "Custom Stagger Timing" },
          { itemName: "No Motion" },
          { itemName: "Min/Max Date Window" },
        ],
      },
      {
        name: "Date",
        thumbnail: "date",
        items: [
          { itemName: "Single Date Picker" },
          { itemName: "Date Range Picker" },
          { itemName: "Multiple Dates Picker" },
          { itemName: "Presets Sidebar" },
          { itemName: "Custom Range Presets" },
          { itemName: "Date Time Picker" },
          { itemName: "Monday Week Start" },
          { itemName: "Min/Max Date Bounds" },
          { itemName: "Weekdays Only" },
          { itemName: "Disabled State" },
        ],
      },
      {
        name: "Skeleton",
        items: [
          { itemName: "Text Skeleton" },
          { itemName: "Avatar Skeleton" },
          { itemName: "Button Skeleton" },
          { itemName: "Badge Skeleton" },
          { itemName: "Card Skeleton" },
          { itemName: "Profile Skeleton" },
          { itemName: "Table Skeleton" },
          { itemName: "Dashboard Skeleton" },
        ],
      },
      {
        name: "Table",
        newItem: true,
        thumbnail: "filterable-table",
        items: [
          { itemName: "Sortable Table" },
          { itemName: "Selectable Table" },
          { itemName: "Expandable Table" },
          { itemName: "Editable Table" },
          { itemName: "Filterable Table" },
          { itemName: "Paginated Table" },
          { itemName: "Footer Table" },
        ],
      },
    ],
  },

  // ─── FEEDBACK ────────────────────────────────────────────
  {
    category: "Feedback",
    icon: "messages-square",
    subcategories: [
      {
        name: "Alert",
        items: [
          { itemName: "Default Alert" },
          { itemName: "Destructive Alert" },
          { itemName: "Tone Alert" },
          { itemName: "Action Alert" },
          { itemName: "Animated Alert" },
        ],
      },
      {
        name: "Spinner",
        items: [
          { itemName: "Default Spinner" },
          { itemName: "Label Spinner" },
          { itemName: "Ring Spinner" },
          { itemName: "Dots Spinner" },
          { itemName: "Pulse Spinner" },
          { itemName: "Overlay Spinner" },
        ],
        moreExamples: ["Gradient Spinner"],
      },
    ],
  },

  // ─── FORMS ───────────────────────────────────────────────
  {
    category: "Forms",
    icon: "text-cursor-input",
    subcategories: [
      {
        name: "Command",
        items: [
          { itemName: "Animated Dialog Command" },
          { itemName: "Default Command" },
          { itemName: "Grouped Command" },
          { itemName: "Slide Command" },
        ],
      },
      {
        name: "OTP Input",
        newItem: true,
        items: [
          { itemName: "Standard OTP" },
          { itemName: "Sizes OTP" },
          { itemName: "No Shell OTP" },
          { itemName: "Custom Separator OTP" },
          { itemName: "Alphanumeric Masked OTP" },
          { itemName: "Paste Clipboard OTP" },
          { itemName: "Interactive Status OTP" },
          { itemName: "Per Slot Validation OTP" },
          { itemName: "Readonly Verified OTP" },
          { itemName: "Card Resend OTP" },
          { itemName: "Group OTP" },
        ],
      },
      {
        name: "Slider",
        thumbnail: "slider",
        newItem: true,
        items: [
          { itemName: "Standard Slider" },
          { itemName: "Sizes Slider" },
          { itemName: "Neutral Slider" },
          { itemName: "Range Slider" },
          { itemName: "Bipolar Slider" },
          { itemName: "Shapes Slider" },
          { itemName: "Stripes Slider" },
          { itemName: "Ticks Slider" },
          { itemName: "Range Ticks Slider" },
          { itemName: "Marks Slider" },
          { itemName: "Icons Slider" },
          { itemName: "Hover Tip Slider" },
          { itemName: "Stream Buffer Slider" },
          { itemName: "Stepper Input Slider" },
          { itemName: "Group Card Slider" },
        ],
      },
      {
        name: "Switch",
        thumbnail: "switch",
        newItem: true,
        items: [
          { itemName: "Minimal Switch" },
          { itemName: "Roll Shape Switch" },
          { itemName: "Segmented Switch" },
          { itemName: "Power Switch" },
          { itemName: "Custom Motion Switch" },
          { itemName: "Validation Switch" },
          { itemName: "Switch Card" },
          { itemName: "Switch Group" },
          { itemName: "Switch Cards Group" },
        ],
      },
    ],
  },

  // ─── LAYOUTS ─────────────────────────────────────────────
  {
    category: "Layouts",
    icon: "layout-dashboard",
    subcategories: [
      {
        name: "Aspect Ratio",
        items: [
          { itemName: "Inbuilt Aspect Ratio" },
          { itemName: "Custom Ratio" },
          { itemName: "Video Aspect Ratio" },
          { itemName: "Captioned Aspect Ratio" },
          { itemName: "Wipe Aspect Ratio" },
          { itemName: "Animated Aspect Ratio" },
        ],
      },
      {
        name: "Card",
        thumbnail: "card",
        items: [
          { itemName: "Media Card" },
          { itemName: "Action Card" },
          { itemName: "Stats Card" },
          { itemName: "Notification Card" },
          { itemName: "Settings Card" },
          { itemName: "Product Card" },
          { itemName: "Update Card" },
          { itemName: "Overview Card" },
        ],
      },
      {
        name: "Carousel",
        thumbnail: "carousel",
        items: [
          { itemName: "Default Carousel" },
          { itemName: "Autoplay Carousel" },
          { itemName: "Thumbnails Carousel" },
          { itemName: "Vertical Carousel" },
          { itemName: "Split Showcase Carousel" },
          { itemName: "Compact Counter Carousel" },
        ],
      },
      // {
      //   name: "Containers",
      //   thumbnail: "premium-container",
      //   items: [
      //     { itemName: "Basic Container" },
      //     { itemName: "Standard Container" },
      //     { itemName: "Premium Container" },
      //   ],
      // },
      // {
      //   name: "Grid Systems",
      //   items: [
      //     { itemName: "Basic Grid" },
      //     { itemName: "Standard Grid" },
      //     { itemName: "Animated Grid" },
      //   ],
      // },
      // {
      //   name: "Masonry Layouts",
      //   thumbnail: "masonry-image-gallery",
      //   items: [
      //     { itemName: "Basic Masonry Layout" },
      //     { itemName: "Standard Masonry Layout" },
      //     { itemName: "Masonry Image Gallery" },
      //   ],
      // },
      //       {
      //         name: "Sidebars",
      //         items: [{ itemName: "Sidebar 1" }],
      //       },
      //       {
      //         name: "Split Layouts",
      //         items: [
      //           { itemName: "Basic Split Layout" },
      //           {
      //             itemName: "Standard Split Layout",
      //           },
      //           {
      //             itemName: "Animated Split Layout",
      //           },
      //           {
      //             itemName: "Premium Split Layout",
      //           },
      //         ],
      //       },
      //       {
      //         name: "Stacks",
      //         items: [
      //           { itemName: "Basic Stack" },
      //           { itemName: "Standard Stack" },
      //           { itemName: "Moderate Stack" },
      //           { itemName: "Complex Stack" },
      //           { itemName: "Animated Stack" },
      //         ],
      //       },
    ],
  },

  // ─── MEDIA ───────────────────────────────────────────────
  {
    category: "Media",
    icon: "image",
    subcategories: [
      {
        name: "Audio",
        items: [
          { itemName: "Audio Player" },
          { itemName: "Compact Audio" },
          { itemName: "Minimal Audio" },
          { itemName: "Waveform Audio" },
          { itemName: "Podcast Audio" },
        ],
      },
      {
        name: "Video",
        items: [
          { itemName: "Default Video" },
          { itemName: "Minimal Video" },
          { itemName: "Compact Video" },
          { itemName: "Theater Video" },
          { itemName: "Hero Video" },
        ],
      },
    ],
  },

  // ─── NAVIGATIONS ──────────────────────────────────────────
  {
    category: "Navigations",
    icon: "compass",
    subcategories: [
      {
        name: "Breadcrumb",
        items: [
          { itemName: "Default Breadcrumb" },
          { itemName: "Icon Breadcrumb" },
          { itemName: "Expandable Breadcrumb" },
          { itemName: "Dropdown Breadcrumb" },
          { itemName: "Custom Separator Breadcrumb" },
          { itemName: "Animated Breadcrumb" },
        ],
      },
      {
        name: "Pagination",
        newItem: true,
        thumbnail: "grouped-pagination",
        items: [
          { itemName: "Compact Pagination" },
          { itemName: "Boundary Jump Pagination" },
          { itemName: "Max Num Pagination" },
          { itemName: "Named Pagination" },
          { itemName: "Progress Pagination" },
          { itemName: "Load More Pagination" },
          { itemName: "Jump Pagination" },
          { itemName: "Ellipsis Pagination" },
          { itemName: "Grouped Pagination" },
          { itemName: "Disabled Pagination" },
          { itemName: "Carousel Pagination" },
          { itemName: "Timeline Pagination" },
          { itemName: "Setup Pagination" },
          { itemName: "Dual Pagination" },
          { itemName: "Table Pagination" },
        ],
      },
      //       {
      //         name: "Tabs",
      //         items: [
      //           { itemName: "Basic Tab" },
      //           { itemName: "Pills Tab" },
      //           { itemName: "Scrollable Tab" },
      //         ],
      //       },
    ],
  },

  // ─── OVERLAY ─────────────────────────────────────────────
  {
    category: "Overlay",
    icon: "layers",
    subcategories: [
      {
        name: "Context Menu",
        items: [
          { itemName: "Default Context Menu" },
          { itemName: "Grouped Context Menu" },
          { itemName: "Nested Context Menu" },
        ],
        moreExamples: ["File Context Menu"],
      },
      {
        name: "Dialog",
        newItem: true,
        thumbnail: "dialog",
        items: [
          { itemName: "Blur Dialog" },
          { itemName: "No Blur Dialog" },
          { itemName: "Motion Disabled Dialog" },
          { itemName: "Confirmation Dialog" },
          { itemName: "Destructive Dialog" },
          { itemName: "Edit Form Dialog" },
          { itemName: "Scrollable Dialog" },
          { itemName: "Fullscreen Dialog" },
          { itemName: "Controlled Dialog" },
          { itemName: "Consent Dialog" },
          { itemName: "Nested Dialog" },
        ],
      },
      {
        name: "Drawer",
        items: [
          { itemName: "Bottom Drawer" },
          { itemName: "Top Drawer" },
          { itemName: "Left Drawer" },
          { itemName: "Right Drawer" },
          { itemName: "Scrollable Drawer" },
          { itemName: "Action Drawer" },
          { itemName: "Instant Drawer" },
          { itemName: "Fullscreen Drawer" },
        ],
      },
      // {
      //   name: "Popover",
      //   items: [],
      // },
      {
        name: "Sheet",
        thumbnail: "top-sheet",
        items: [
          { itemName: "Left Sheet" },
          { itemName: "Right Sheet" },
          { itemName: "Top Sheet" },
          { itemName: "Bottom Sheet" },
          { itemName: "Persistent Sheet" },
          { itemName: "Controlled Sheet" },
        ],
      },
      // {
      //   name: "Toast",
      //   items: [],
      // },
      // {
      //   name: "Tooltip",
      //   items: [],
      // },
    ],
  },

  // ─── TYPOGRAPHY ──────────────────────────────────────────
  {
    category: "Typography",
    icon: "type",
    subcategories: [
      {
        name: "Blockquote",
        items: [
          { itemName: "Verse Blockquote" },
          { itemName: "Pull Quote" },
          { itemName: "Tone Quote" },
          { itemName: "Card Blockquote" },
          { itemName: "Shiny Quote" },
          { itemName: "Testimonial Blockquote" },
        ],
      },
    ],
  },
]);
