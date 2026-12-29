/* ==========================================================================
   ROMANTIC BIRTHDAY SITE — EASY CUSTOMIZATION CONFIG
   --------------------------------------------------------------------------
   Edit anything in this file to personalize dates, captions, messages,
   and photo paths. To use your own photos, simply drop them into:
     assets/images/
   using the exact filenames listed below (or change the paths here).
   ========================================================================== */

window.BIRTHDAY_CONFIG = {
  // Subtle top bar labels for each chapter
  chapters: [
    { id: 1, hash: "welcome",  label: "Welcome" },
    { id: 2, hash: "story",    label: "Our Beginning" },
    { id: 3, hash: "memories", label: "Memory Gallery" },
    { id: 4, hash: "reasons",  label: "Love Tokens" },
    { id: 5, hash: "wish",     label: "The Grand Wish" }
  ],

  // ------------------------------------------------------------------------
  // PAGE 2: OUR STORY TIMELINE
  // Recommended aspect ratio: square (1:1) or landscape (4:3)
  // ------------------------------------------------------------------------
  timeline: [
    {
      title: "It was our first day going out, just the two of us.",
      date: "22/09/2026",
      note: "When my world got a million times brighter.",
      image: "assets/images/photo-timeline-1.jpg",
      placeholderLabel: "photo-timeline-1.jpg",
      icon: "sparkle"
    },
    {
      title: "Our First Picture",
      date: "28/08/2026",
      note: "Sitting across from you, too nervous to stop smiling.",
      image: "assets/images/photo-timeline-2.jpg",
      placeholderLabel: "photo-timeline-2.jpg",
      objectPosition: "60% center",
      icon: "photo"
    },
    {
      title: "First Mirror Selfie",
      date: "02/11/2026",
      note: "Lost, laughing, and realizing you were my home.",
      image: "assets/images/photo-timeline-3.jpg",
      placeholderLabel: "photo-timeline-3.jpg",
      objectPosition: "center 44%",
      icon: "camera"
    },
    {
      title: "My happy place",
      date: "10/12/2026",
      note: "Every ordinary day made extraordinary with you.",
      image: "assets/images/photo-timeline-4.jpg",
      placeholderLabel: "photo-timeline-4.jpg",
      icon: "heart"
    }
  ],

  // ------------------------------------------------------------------------
  // PAGE 3: OUR MEMORY WALL (2x3 Polaroid Grid)
  // Click any photo to open the full-screen lightbox modal.
  // ------------------------------------------------------------------------
  memories: [
    {
      title: "The sweetest laugh",
      caption: "Your laugh is my favorite sound in the world",
      image: "assets/images/memory-1.jpg",
      placeholderLabel: "memory-1.jpg",
      objectPosition: "center 32%",
      accent: "tape-left",
      tilt: "-2.2deg"
    },
    {
      title: "My Favourite View",
      caption: "Every moment feels special when I'm with you.",
      image: "assets/images/memory-2.jpg",
      placeholderLabel: "memory-2.jpg",
      accent: "paperclip",
      tilt: "1.8deg"
    },
    {
      title: "Partners in Everything",
      caption: "Even ordinary dates become unforgettable with you.",
      image: "assets/images/memory-3.jpg",
      placeholderLabel: "memory-3.jpg",
      objectPosition: "center 20%",
      accent: "pin-rose",
      tilt: "1.2deg"
    },
    {
      title: "Silly & candid",
      caption: "Nobody makes me laugh like you do",
      date: "27/11/2026",
      image: "assets/images/memory-4.jpg",
      placeholderLabel: "memory-4.jpg",
      objectPosition: "center 22%",
      accent: "tape-both",
      tilt: "-1.6deg"
    },
    {
      title: "Our Crazy Little World",
      caption: "A little craziness, endless laughter, and a whole lot of love. ❤️",
      image: "assets/images/memory-5.jpg",
      placeholderLabel: "memory-5.jpg",
      accent: "pin-gold",
      tilt: "-1.1deg"
    },
    {
      title: "Cozy embrace",
      caption: "In your arms is where I always want to be",
      date: "10/12/2026",
      image: "assets/images/memory-6.jpg",
      placeholderLabel: "memory-6.jpg",
      objectPosition: "center 45%",
      accent: "tape-right",
      tilt: "2deg"
    }
  ],

  // ------------------------------------------------------------------------
  // PAGE 4: A FEW REASONS I ADORE YOU (2x2 Love-Token Cards)
  // ------------------------------------------------------------------------
  reasons: [
    {
      title: "Your Golden Heart",
      text: "The way you care so deeply for everyone around you, always putting warmth and kindness into the world.",
      icon: "heart-gold"
    },
    {
      title: "Your Beautiful Laugh",
      text: "An instant cure for my hardest days. Just hearing you laugh makes everything completely okay.",
      icon: "smile"
    },
    {
      title: "Our Little Conversations",
      text: "How we can talk for hours about absolutely nothing, or sit in comfortable silence, and it still feels like home.",
      icon: "chat"
    },
    {
      title: "You Are My Safe Place",
      text: "No matter where life takes us, being with you is the only place I ever truly want to be.",
      icon: "home-heart"
    }
  ],

  // ------------------------------------------------------------------------
  // PAGE 5: BIRTHDAY SONG (optional custom MP3)
  // Leave customAudio blank ("") to use the built-in dreamy Rhodes birthday
  // beat, or drop an MP3 in assets/audio/ and set its path here (e.g.
  // "assets/audio/birthday-song.mp3").
  // ------------------------------------------------------------------------
  music: {
    customAudio: ""
  },

  // ------------------------------------------------------------------------
  // PAGE 5: BIRTHDAY LETTER
  // ------------------------------------------------------------------------
  letter: {
    salutation: "To My Dearest,",
    paragraphs: [
      "On this special day, I just want to thank you for being you. Thank you for every smile, every hug, every inside joke, and the quiet comfort of your presence. You deserve the absolute world today and every day.",
      "I hope this year brings you as much joy as you bring into my life every single day. I'll be right here cheering you on through it all.",
      "Happy Birthday, my love."
    ],
    closing: "Forever and always yours,",
    signature: "Tanish"
  }
};
