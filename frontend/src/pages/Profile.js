import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserProfile, getUserSubmissions } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Avatar, AvatarFallback } from '../components/ui/avatar';
import { Trophy, Target, Calendar, TrendingUp, Award, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const targetUserId = userId || currentUser?.id;

  useEffect(() => {
    if (targetUserId) {
      fetchProfile();
      fetchSubmissions();
    }
  }, [targetUserId]);

  const fetchProfile = async () => {
    try {
      let data;
      if (targetUserId === currentUser?.id) {
        data = currentUser;
      } else {
        data = await getUserProfile(targetUserId);
      }
      setProfile(data);
    } catch (error) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const data = await getUserSubmissions(targetUserId);
      setSubmissions(data);
    } catch (error) {
      console.error('Failed to fetch submissions');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-400">Profile not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <Card className="bg-zinc-900/50 border-zinc-800 mb-8" data-testid="profile-header">
          <CardContent className="pt-8">
            <div className="flex items-start gap-6">
              <Avatar className="h-24 w-24 border-4 border-cyan-500/30">
                <AvatarFallback className="bg-gradient-to-br from-cyan-500 to-blue-600 text-white text-3xl font-bold">
                  {profile.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
                  {profile.name}
                </h1>
                <p className="text-zinc-400 mb-4">{profile.email}</p>
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-cyan-500" />
                    <span className="text-2xl font-bold text-cyan-400">{profile.rating}</span>
                    <span className="text-zinc-500">Rating</span>
                  </div>
                  {profile.role === 'admin' && (
                    <Badge className="bg-purple-500/10 text-purple-400 border-purple-500/20">
                      Admin
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Stats */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="stats-card">
              <CardHeader>
                <CardTitle className="text-white">Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                  <div>
                    <div className="flex items-center gap-2 text-zinc-400 mb-1">
                      <Target className="h-4 w-4" />
                      <span className="text-sm">Problems Solved</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{profile.stats?.problems_solved || 0}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-zinc-400 mb-1">
                      <Calendar className="h-4 w-4" />
                      <span className="text-sm">Contests</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{profile.stats?.contests_played || 0}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-zinc-400 mb-1">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-sm">Accuracy</span>
                    </div>
                    <p className="text-2xl font-bold text-white">{Math.round((profile.stats?.accuracy || 0) * 100)}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Topic Ratings */}
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="topic-ratings-card">
              <CardHeader>
                <CardTitle className="text-white">Topic Ratings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {profile.topic_ratings && Object.entries(profile.topic_ratings).map(([topic, rating]) => (
                    <div key={topic} className="flex items-center justify-between">
                      <span className="text-zinc-300 capitalize">{topic}</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-2 bg-zinc-800 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-cyan-500 to-blue-600"
                            style={{ width: `${Math.min((rating / 2000) * 100, 100)}%` }}
                          ></div>
                        </div>
                        <span className="text-cyan-400 font-semibold w-12 text-right">{rating}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Submissions */}
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="submissions-card">
              <CardHeader>
                <CardTitle className="text-white">Recent Submissions</CardTitle>
              </CardHeader>
              <CardContent>
                {submissions.length > 0 ? (
                  <div className="space-y-3">
                    {submissions.slice(0, 10).map((sub, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-zinc-800/50" data-testid={`submission-${i}`}>
                        <div className="flex items-center gap-3">
                          {sub.verdict === 'AC' ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : (
                            <div className="h-5 w-5 rounded-full border-2 border-red-500"></div>
                          )}
                          <div>
                            <p className="text-white font-medium">Problem {sub.problem_id.slice(0, 8)}</p>
                            <p className="text-xs text-zinc-500">{new Date(sub.created_at).toLocaleString()}</p>
                          </div>
                        </div>
                        <Badge className={sub.verdict === 'AC' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}>
                          {sub.verdict}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-zinc-400 text-center py-8">No submissions yet</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Achievements */}
          <div className="space-y-6">
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="achievements-card">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Award className="h-5 w-5 text-cyan-500" />
                  Achievements
                </CardTitle>
              </CardHeader>
              <CardContent>
                {profile.achievements && profile.achievements.length > 0 ? (
                  <div className="space-y-3">
                    {profile.achievements.map((achievement, i) => (
                      <div key={i} className="p-3 rounded-lg bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
                        <p className="text-cyan-400 font-medium">{achievement}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-zinc-400 text-sm text-center py-8">
                    No achievements yet. Start solving problems!
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Weak Topics */}
            {profile.weak_topics && profile.weak_topics.length > 0 && (
              <Card className="bg-zinc-900/50 border-zinc-800" data-testid="weak-topics-card">
                <CardHeader>
                  <CardTitle className="text-white">Areas to Improve</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {profile.weak_topics.map((topic, i) => (
                      <Badge key={i} variant="outline" className="border-orange-500/50 text-orange-400">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
