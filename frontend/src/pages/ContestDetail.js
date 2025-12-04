import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getContest, registerContest, getLeaderboard } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Calendar, Clock, Trophy, Target } from 'lucide-react';
import { toast } from 'sonner';

const ContestDetail = () => {
  const { contestId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);

  useEffect(() => {
    fetchContestData();
  }, [contestId]);

  const fetchContestData = async () => {
    try {
      const data = await getContest(contestId);
      setContest(data);
      if (data.status !== 'upcoming') {
        const lb = await getLeaderboard(contestId);
        setLeaderboard(lb);
      }
    } catch (error) {
      toast.error('Failed to fetch contest');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setRegistering(true);
    try {
      await registerContest(contestId);
      toast.success('Registered successfully!');
      fetchContestData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!contest) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-400">Contest not found</p>
      </div>
    );
  }

  const isRegistered = contest.registered_users?.includes(user?.id);

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="bg-zinc-900/50 border-zinc-800 mb-8" data-testid="contest-detail-card">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-3">
                  <CardTitle className="text-3xl text-white">{contest.name}</CardTitle>
                  <Badge className={contest.status === 'live' ? 'bg-green-500/10 text-green-400' : ''}>
                    {contest.status === 'live' && <span className="animate-pulse mr-1">•</span>}
                    {contest.status.toUpperCase()}
                  </Badge>
                </div>
                <p className="text-zinc-400">{contest.description}</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-cyan-500" />
                <div>
                  <p className="text-xs text-zinc-500">Start Date</p>
                  <p className="text-white">{new Date(contest.start_time).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-cyan-500" />
                <div>
                  <p className="text-xs text-zinc-500">Start Time</p>
                  <p className="text-white">{new Date(contest.start_time).toLocaleTimeString()}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Target className="h-5 w-5 text-cyan-500" />
                <div>
                  <p className="text-xs text-zinc-500">Duration</p>
                  <p className="text-white">{contest.duration} minutes</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Trophy className="h-5 w-5 text-cyan-500" />
                <div>
                  <p className="text-xs text-zinc-500">Participants</p>
                  <p className="text-white">{contest.registered_users?.length || 0}</p>
                </div>
              </div>
            </div>

            {contest.status === 'upcoming' && (
              <div className="flex gap-3">
                {isRegistered ? (
                  <Badge className="bg-green-500/10 text-green-400 border-green-500/20" data-testid="registered-badge">
                    Registered
                  </Badge>
                ) : (
                  <Button
                    onClick={handleRegister}
                    disabled={registering}
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                    data-testid="register-button"
                  >
                    {registering ? 'Registering...' : 'Register Now'}
                  </Button>
                )}
              </div>
            )}

            {contest.status === 'live' && (
              <Button
                onClick={() => navigate(`/contests/${contestId}/problems`)}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                data-testid="enter-contest-button"
              >
                Enter Contest
              </Button>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="problems" className="mb-8">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="problems" data-testid="problems-tab">Problems</TabsTrigger>
            <TabsTrigger value="leaderboard" data-testid="leaderboard-tab">Leaderboard</TabsTrigger>
          </TabsList>

          <TabsContent value="problems">
            {contest.problems && contest.problems.length > 0 ? (
              <div className="space-y-4">
                {contest.problems.map((problem, index) => (
                  <Card 
                    key={problem.id} 
                    className="bg-zinc-900/50 border-zinc-800 hover:border-cyan-500/50 transition-all cursor-pointer"
                    onClick={() => navigate(`/problems/${problem.id}?contest=${contestId}`)}
                    data-testid={`problem-card-${index}`}
                  >
                    <CardContent className="py-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-zinc-500 font-mono">{String.fromCharCode(65 + index)}</span>
                          <div>
                            <h3 className="text-white font-semibold">{problem.title}</h3>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge className={problem.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' : problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}>
                                {problem.difficulty}
                              </Badge>
                              {problem.topics?.slice(0, 2).map((topic, i) => (
                                <Badge key={i} variant="outline" className="text-xs">
                                  {topic}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        <Button size="sm" data-testid={`solve-problem-button-${index}`}>
                          Solve
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="py-8 text-center text-zinc-400">
                  Problems will be revealed when the contest starts
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="leaderboard">
            {leaderboard.length > 0 ? (
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="w-full" data-testid="leaderboard-table">
                      <thead className="bg-zinc-800/50 border-b border-zinc-700">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Rank</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase">User</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Score</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Solved</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-zinc-400 uppercase">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {leaderboard.map((entry, index) => (
                          <tr key={entry.user_id} className="hover:bg-zinc-800/30" data-testid={`leaderboard-row-${index}`}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`font-bold ${entry.rank <= 3 ? 'text-cyan-500' : 'text-white'}`}>
                                #{entry.rank}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-white">{entry.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-white">{entry.score}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-white">{entry.problems_solved}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-zinc-400">{Math.round(entry.time / 1000)}s</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-zinc-900/50 border-zinc-800">
                <CardContent className="py-8 text-center text-zinc-400">
                  No submissions yet
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ContestDetail;
