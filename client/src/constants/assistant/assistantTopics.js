// What Pulse can be asked on each page. about: ends "Ask about …". questions: to start with, in the words of a beginner
export const ASSISTANT_TOPICS = {
  social: {
    about: "this social media account",
    questions: ["Is this account growing?", "Which posts worked best in the last 14 days?", "What should we post more of?"],
  },
  posts: {
    about: "the posts of this account",
    questions: ["Which posts were saved and shared the most?", "Do reels work better than pictures?", "What do the best posts have in common?"],
  },
  post: {
    about: "this post",
    questions: ["How did this post do compared with the others?", "Why did it do well, or not?", "What should the next post do differently?"],
  },
  ads: {
    about: "the campaigns of this account",
    questions: ["Which campaign needs attention?", "Where do we waste money?", "What changed in the last 14 days?"],
  },
  campaign: {
    about: "this campaign",
    questions: ["What is going wrong in this campaign?", "Which ad set or ad wastes money?", "How does it compare with its benchmark?"],
  },
  adset: {
    about: "this ad set",
    questions: ["Does this ad set do better than the others?", "Which of its ads works best?", "Where can we spend less without losing results?"],
  },
  ad: {
    about: "this ad",
    questions: ["Is this ad worth its money?", "How does it compare with the other ads?", "What should we test next?"],
  },
  other: {
    about: "social media and ads",
    questions: ["Which social media accounts are growing?", "Which posts worked best in the last 14 days?", "Which campaigns need attention?"],
  },
};
