import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createProblem, createContest } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Settings } from 'lucide-react';
import { toast } from 'sonner';

const Admin = () => {
  const navigate = useNavigate();
  const [problemData, setProblemData] = useState({
    title: '',
    slug: '',
    description: '',
    difficulty: 'Easy',
    topics: [],
    constraints: '',
    input_format: '',
    output_format: '',
    examples: [],
    test_cases: [],
    time_limit: 2000,
    memory_limit: 256
  });

  const [contestData, setContestData] = useState({
    name: '',
    description: '',
    type: 'WeeklyContest',
    start_time: '',
    end_time: '',
    duration: 120,
    problem_ids: [],
    rating_change_enabled: true
  });

  const handleCreateProblem = async (e) => {
    e.preventDefault();
    try {
      await createProblem(problemData);
      toast.success('Problem created successfully');
      setProblemData({
        title: '',
        slug: '',
        description: '',
        difficulty: 'Easy',
        topics: [],
        constraints: '',
        input_format: '',
        output_format: '',
        examples: [],
        test_cases: [],
        time_limit: 2000,
        memory_limit: 256
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create problem');
    }
  };

  const handleCreateContest = async (e) => {
    e.preventDefault();
    try {
      await createContest(contestData);
      toast.success('Contest created successfully');
      setContestData({
        name: '',
        description: '',
        type: 'WeeklyContest',
        start_time: '',
        end_time: '',
        duration: 120,
        problem_ids: [],
        rating_change_enabled: true
      });
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to create contest');
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8" data-testid="admin-header">
          <h1 className="text-4xl font-bold text-white mb-2 flex items-center gap-3" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            <Settings className="h-8 w-8 text-cyan-500" />
            Admin Panel
          </h1>
          <p className="text-zinc-400">Manage problems, contests, and platform settings</p>
        </div>

        <Tabs defaultValue="problem" className="mb-8">
          <TabsList className="bg-zinc-900 border border-zinc-800">
            <TabsTrigger value="problem" data-testid="problem-tab">Create Problem</TabsTrigger>
            <TabsTrigger value="contest" data-testid="contest-tab">Create Contest</TabsTrigger>
          </TabsList>

          <TabsContent value="problem">
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="create-problem-card">
              <CardHeader>
                <CardTitle className="text-white">Create New Problem</CardTitle>
                <CardDescription>Add a new coding problem to the platform</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateProblem} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="title" className="text-zinc-300">Title</Label>
                      <Input
                        id="title"
                        value={problemData.title}
                        onChange={(e) => setProblemData({ ...problemData, title: e.target.value })}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="problem-title-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="slug" className="text-zinc-300">Slug</Label>
                      <Input
                        id="slug"
                        value={problemData.slug}
                        onChange={(e) => setProblemData({ ...problemData, slug: e.target.value })}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="problem-slug-input"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-zinc-300">Description</Label>
                    <Textarea
                      id="description"
                      value={problemData.description}
                      onChange={(e) => setProblemData({ ...problemData, description: e.target.value })}
                      required
                      rows={6}
                      className="bg-zinc-800 border-zinc-700 text-white"
                      data-testid="problem-description-input"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="difficulty" className="text-zinc-300">Difficulty</Label>
                      <Select value={problemData.difficulty} onValueChange={(val) => setProblemData({ ...problemData, difficulty: val })}>
                        <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white" data-testid="difficulty-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-zinc-700">
                          <SelectItem value="Easy">Easy</SelectItem>
                          <SelectItem value="Medium">Medium</SelectItem>
                          <SelectItem value="Hard">Hard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="topics" className="text-zinc-300">Topics (comma-separated)</Label>
                      <Input
                        id="topics"
                        value={problemData.topics.join(', ')}
                        onChange={(e) => setProblemData({ ...problemData, topics: e.target.value.split(',').map(t => t.trim()) })}
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="topics-input"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                    data-testid="create-problem-button"
                  >
                    Create Problem
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contest">
            <Card className="bg-zinc-900/50 border-zinc-800" data-testid="create-contest-card">
              <CardHeader>
                <CardTitle className="text-white">Create New Contest</CardTitle>
                <CardDescription>Schedule a new coding contest</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateContest} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="contest-name" className="text-zinc-300">Contest Name</Label>
                    <Input
                      id="contest-name"
                      value={contestData.name}
                      onChange={(e) => setContestData({ ...contestData, name: e.target.value })}
                      required
                      className="bg-zinc-800 border-zinc-700 text-white"
                      data-testid="contest-name-input"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contest-description" className="text-zinc-300">Description</Label>
                    <Textarea
                      id="contest-description"
                      value={contestData.description}
                      onChange={(e) => setContestData({ ...contestData, description: e.target.value })}
                      required
                      rows={3}
                      className="bg-zinc-800 border-zinc-700 text-white"
                      data-testid="contest-description-input"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contest-type" className="text-zinc-300">Contest Type</Label>
                      <Select value={contestData.type} onValueChange={(val) => setContestData({ ...contestData, type: val })}>
                        <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white" data-testid="contest-type-select">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-zinc-800 border-zinc-700">
                          <SelectItem value="WeeklyContest">Weekly Contest</SelectItem>
                          <SelectItem value="MiniRound">Mini Round</SelectItem>
                          <SelectItem value="NewbieContest">Newbie Contest</SelectItem>
                          <SelectItem value="TeamContest">Team Contest</SelectItem>
                          <SelectItem value="Duel">Duel</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="duration" className="text-zinc-300">Duration (minutes)</Label>
                      <Input
                        id="duration"
                        type="number"
                        value={contestData.duration}
                        onChange={(e) => setContestData({ ...contestData, duration: parseInt(e.target.value) })}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="duration-input"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="start-time" className="text-zinc-300">Start Time</Label>
                      <Input
                        id="start-time"
                        type="datetime-local"
                        value={contestData.start_time}
                        onChange={(e) => setContestData({ ...contestData, start_time: e.target.value })}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="start-time-input"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="end-time" className="text-zinc-300">End Time</Label>
                      <Input
                        id="end-time"
                        type="datetime-local"
                        value={contestData.end_time}
                        onChange={(e) => setContestData({ ...contestData, end_time: e.target.value })}
                        required
                        className="bg-zinc-800 border-zinc-700 text-white"
                        data-testid="end-time-input"
                      />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                    data-testid="create-contest-button"
                  >
                    Create Contest
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Admin;
