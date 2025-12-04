import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getContests } from '../services/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Trophy, Clock, Target, TrendingUp, Calendar } from 'lucide-react';
import { toast } from 'sonner';

const Dashboard = () => {
  const { user } = useAuth();
  const [upcomingContests, setUpcomingContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchUpcomingContests();
  }, []);

  const fetchUpcomingContests = async () => {
    try {
      const contests = await getContests({ status: 'upcoming' });
      setUpcomingContests(contests.slice(0, 3));
    } catch (error) {
      toast.error('Failed to fetch contests');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    { label: 'Rating', value: user?.rating || 1200, icon: <Trophy className="h-5 w-5" />, color: 'text-cyan-500' },
    { label: 'Problems Solved', value: user?.stats?.problems_solved || 0, icon: <Target className="h-5 w-5" />, color: 'text-green-500' },
    { label: 'Contests Played', value: user?.stats?.contests_played || 0, icon: <Calendar className="h-5 w-5" />, color: 'text-blue-500' },
    { label: 'Accuracy', value: `${Math.round((user?.stats?.accuracy || 0) * 100)}%`, icon: <TrendingUp className="h-5 w-5" />, color: 'text-purple-500' },
  ];

  const getContestTypeColor = (type) => {
    const colors = {
      'WeeklyContest': 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      'MiniRound': 'bg-green-500/10 text-green-400 border-green-500/20',
      'NewbieContest': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'TeamContest': 'bg-purple-500/10 text-purple-400 border-purple-500/20',
      'Duel': 'bg-orange-500/10 text-orange-400 border-orange-500/20',
    };
    return colors[type] || 'bg-zinc-700/10 text-zinc-400 border-zinc-700/20';
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Welcome Section */}
        <div className="mb-8" data-testid="dashboard-welcome">
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Welcome back, {user?.name}!
          </h1>
          <p className="text-zinc-400">Track your progress and join upcoming contests</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-zinc-900/50 border-zinc-800" data-testid={`stat-card-${index}`}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-zinc-400 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-white">{stat.value}</p>
                  </div>
                  <div className={`${stat.color}`}>
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upcoming Contests */}
        <Card className="bg-zinc-900/50 border-zinc-800 mb-8" data-testid="upcoming-contests-section">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-white flex items-center gap-2">
                  <Clock className="h-5 w-5 text-cyan-500" />
                  Upcoming Contests
                </CardTitle>
                <CardDescription>Register now to participate</CardDescription>
              </div>
              <Button 
                variant="outline" 
                onClick={() => navigate('/contests')}
                className="border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10"
                data-testid="view-all-contests-button"
              >
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-zinc-400">Loading contests...</div>
            ) : upcomingContests.length > 0 ? (
              <div className="space-y-4">
                {upcomingContests.map((contest, index) => (
                  <div 
                    key={contest.id} 
                    className="flex items-center justify-between p-4 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 transition-colors cursor-pointer"
                    onClick={() => navigate(`/contests/${contest.id}`)}
                    data-testid={`upcoming-contest-${index}`}
                  >
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">{contest.name}</h3>
                      <div className="flex items-center gap-3 text-sm text-zinc-400">
                        <span>{new Date(contest.start_time).toLocaleString()}</span>
                        <span>•</span>
                        <span>{contest.duration} minutes</span>
                      </div>
                    </div>
                    <Badge className={`${getContestTypeColor(contest.type)}`}>
                      {contest.type}
                    </Badge>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-zinc-400">No upcoming contests</div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-zinc-900/50 border-zinc-800" data-testid="practice-section">
            <CardHeader>
              <CardTitle className="text-white">Practice Problems</CardTitle>
              <CardDescription>Improve your skills with practice</CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={() => navigate('/problems')}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                data-testid="go-to-problems-button"
              >
                Browse Problems
              </Button>
            </CardContent>
          </Card>

          <Card className="bg-zinc-900/50 border-zinc-800" data-testid="achievements-section">
            <CardHeader>
              <CardTitle className="text-white">Achievements</CardTitle>
              <CardDescription>Your earned badges</CardDescription>
            </CardHeader>
            <CardContent>
              {user?.achievements?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {user.achievements.map((achievement, index) => (
                    <Badge key={index} variant="outline" className="border-cyan-500/50 text-cyan-400">
                      {achievement}
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-zinc-400 text-sm">Start solving problems to earn achievements!</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
