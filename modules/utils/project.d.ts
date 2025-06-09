interface Project {
    id: string;
    title: string;
    category: string;
    level: string;
    publishedAt: string;
    timeRemaining: string;
    proposals: number;
    interested: number;
    description: string;
    client: {
      name: string;
      rating: number;
      reviews: number;
    };
  }