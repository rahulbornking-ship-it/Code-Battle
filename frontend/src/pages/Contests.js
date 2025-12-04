import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getContests } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Calendar, Clock, Users, Trophy } from 'lucide-react';
import { toast } from 'sonner';

const Contests = () => {
  const [contests, setContests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchContests();
  }, [activeTab]);

  const fetchContests = async () => {
    setLoading(true);
    try {
      const filters = activeTab !== 'all' ? { status: activeTab } : {};
      const data = await getContests(filters);
      setContests(data);
    } catch (error) {
      toast.error('Failed to fetch contests');
    } finally {
      setLoading(false);
    }
  };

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

  const getStatusColor = (status) => {
    const colors = {
      'upcoming': 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      'live': 'bg-green-500/10 text-green-400 border-green-500/20',
      'finished': 'bg-zinc-700/10 text-zinc-400 border-zinc-700/20',
    };
    return colors[status] || '';
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8" data-testid="contests-header">
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Contests
          </h1>
          <p className="text-zinc-400">Compete, learn, and climb the rankings</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-8">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="all" data-testid="tab-all">All Contests</TabsTrigger>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="live" data-testid="tab-live">Live</TabsTrigger>
            <TabsTrigger value="finished" data-testid="tab-finished">Past</TabsTrigger>
          </TabsList>
        </Tabs>

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
            <p className="mt-4 text-zinc-400">Loading contests...</p>
          </div>
        ) : contests.length > 0 ? (
          <div className="grid grid-cols-1 gap-6">
            {contests.map((contest, index) => (
              <Card 
                key={contest.id} 
                className="bg-zinc-900/50 border-zinc-800 hover:border-cyan-500/50 transition-all cursor-pointer"
                onClick={() => navigate(`/contests/${contest.id}`)}
                data-testid={`contest-card-${index}`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-white text-2xl">{contest.name}</CardTitle>
                        <Badge className={getStatusColor(contest.status)}>
                          {contest.status === 'live' && <span className="animate-pulse mr-1">•</span>}
                          {contest.status.toUpperCase()}
                        </Badge>
                      </div>
                      <p className="text-zinc-400 text-sm mt-2">{contest.description}</p>
                    </div>
                    <Badge className={getContestTypeColor(contest.type)}>
                      {contest.type}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Calendar className="h-4 w-4 text-cyan-500" />
                      <span>{new Date(contest.start_time).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Clock className="h-4 w-4 text-cyan-500" />
                      <span>{new Date(contest.start_time).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400">
                      <Users className="h-4 w-4 text-cyan-500" />
                      <span>{contest.registered_users?.length || 0} registered</span>
                    </div>
                  </div>
                  <div className="mt-4 flex items-center gap-3">
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(`/contests/${contest.id}`);
                      }}
                      data-testid={`view-contest-button-${index}`}
                    >
                      View Contest
                    </Button>
                    {contest.status === 'live' && (
                      <Button 
                        size="sm"
                        variant="outline"
                        className="border-green-500/50 text-green-400 hover:bg-green-500/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/contests/${contest.id}`);
                        }}
                      >
                        Join Now
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="py-16 text-center">
              <Trophy className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-400 text-lg">No contests found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Contests;
