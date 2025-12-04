import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Trophy, Swords, Users, Code2, TrendingUp, Award } from 'lucide-react';

const Landing = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: <Trophy className="h-10 w-10 text-cyan-500" />,
      title: 'Weekly Contests',
      description: 'Compete in scheduled weekly coding contests and climb the leaderboard'
    },
    {
      icon: <Swords className="h-10 w-10 text-blue-500" />,
      title: 'Duel Mode',
      description: '1v1 battles with other coders. Challenge friends or random opponents'
    },
    {
      icon: <Users className="h-10 w-10 text-purple-500" />,
      title: 'Team Battles',
      description: 'Form teams and compete together in collaborative contests'
    },
    {
      icon: <Code2 className="h-10 w-10 text-green-500" />,
      title: 'Multi-Language',
      description: 'Code in C++, Java, Python, or JavaScript. Your choice'
    },
    {
      icon: <TrendingUp className="h-10 w-10 text-orange-500" />,
      title: 'Rating System',
      description: 'Track your progress with ELO-based ratings across different topics'
    },
    {
      icon: <Award className="h-10 w-10 text-pink-500" />,
      title: 'Achievements',
      description: 'Earn badges and achievements as you solve more problems'
    }
  ];

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-950/20 via-zinc-950 to-blue-950/20"></div>
        <div className="absolute inset-0" style={{
          backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(6, 182, 212, 0.08) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }}></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24">
          <div className="text-center">
            <h1 
              className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6"
              style={{ fontFamily: 'Space Grotesk, sans-serif' }}
              data-testid="hero-title"
            >
              <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-500 bg-clip-text text-transparent">
                Master Coding Through
              </span>
              <br />
              <span className="text-white">Competitive Battles</span>
            </h1>
            <p className="text-xl text-zinc-400 mb-10 max-w-2xl mx-auto">
              Join weekly contests, challenge peers in duels, and level up your coding skills with real-time competitions
            </p>
            <div className="flex gap-4 justify-center">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-lg px-8 h-12"
                onClick={() => navigate('/register')}
                data-testid="get-started-button"
              >
                Get Started
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 text-lg px-8 h-12"
                onClick={() => navigate('/contests')}
                data-testid="view-contests-button"
              >
                View Contests
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <h2 
          className="text-4xl font-bold text-center mb-16 text-white"
          style={{ fontFamily: 'Space Grotesk, sans-serif' }}
          data-testid="features-title"
        >
          Why Choose LeetBattle?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index} 
              className="bg-zinc-900/50 border-zinc-800 hover:border-cyan-500/50 transition-all duration-300 backdrop-blur-sm"
              data-testid={`feature-card-${index}`}
            >
              <CardHeader>
                <div className="mb-4">{feature.icon}</div>
                <CardTitle className="text-white">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-zinc-400">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-gradient-to-r from-cyan-950/30 to-blue-950/30 border-y border-cyan-900/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 
            className="text-3xl sm:text-4xl font-bold mb-4 text-white"
            style={{ fontFamily: 'Space Grotesk, sans-serif' }}
            data-testid="cta-title"
          >
            Ready to Battle?
          </h2>
          <p className="text-zinc-400 mb-8 text-lg">
            Join thousands of developers improving their skills through competition
          </p>
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-lg px-10 h-12"
            onClick={() => navigate('/register')}
            data-testid="cta-button"
          >
            Start Competing Now
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Landing;
