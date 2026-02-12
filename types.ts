
import React from 'react';

export interface UserData {
  name: string;
  phone: string;
  country: string;
  state: string;
  district: string;
  city: string;
  pincode: string;
  crop: string;
  language: 'English' | 'Hindi' | 'Telugu';
  status: 'Growing' | 'Planning';
  waterFacility?: string;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  image?: string; // base64 image data
  groundingUrls?: { title: string; uri: string }[];
}

export interface Feature {
  title: string;
  description: string;
  icon: React.ReactNode;
  prompt: string;
}

export interface GroundingMetadata {
  web?: {
    uri: string;
    title: string;
  };
}
