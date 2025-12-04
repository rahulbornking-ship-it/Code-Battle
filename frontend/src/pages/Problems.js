import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getProblems } from '../services/api';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Code2 } from 'lucide-react';
import { toast } from 'sonner';

const Problems = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [topicFilter, setTopicFilter] = useState('');
  const navigate = useNavigate();

  const topics = ['DP', 'Graphs', 'Greedy', 'Arrays', 'Strings', 'Math', 'Trees'];

  useEffect(() => {
    fetchProblems();
  }, [difficultyFilter, topicFilter]);

  const fetchProblems = async () => {
    setLoading(true);
    try {
      const filters = {};
      if (difficultyFilter) filters.difficulty = difficultyFilter;
      if (topicFilter) filters.topic = topicFilter;
      const data = await getProblems(filters);
      setProblems(data);
    } catch (error) {
      toast.error('Failed to fetch problems');
    } finally {
      setLoading(false);
    }
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'Easy': 'bg-green-500/10 text-green-400 border-green-500/20',
      'Medium': 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      'Hard': 'bg-red-500/10 text-red-400 border-red-500/20',
    };
    return colors[difficulty] || '';
  };

  return (
    <div className="min-h-screen bg-zinc-950 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8" data-testid="problems-header">
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            Problems
          </h1>
          <p className="text-zinc-400">Practice and improve your coding skills</p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-8">
          <Select value={difficultyFilter} onValueChange={setDifficultyFilter}>
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-700" data-testid="difficulty-filter">
              <SelectValue placeholder="Difficulty" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700">
              <SelectItem value="all">All Difficulties</SelectItem>
              <SelectItem value="Easy">Easy</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Hard">Hard</SelectItem>
            </SelectContent>
          </Select>

          <Select value={topicFilter} onValueChange={setTopicFilter}>
            <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-700" data-testid="topic-filter">
              <SelectValue placeholder="Topic" />
            </SelectTrigger>
            <SelectContent className="bg-zinc-900 border-zinc-700">
              <SelectItem value="all">All Topics</SelectItem>
              {topics.map(topic => (
                <SelectItem key={topic} value={topic}>{topic}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          {(difficultyFilter || topicFilter) && (
            <Button
              variant="outline"
              onClick={() => {
                setDifficultyFilter('');
                setTopicFilter('');
              }}
              className="border-zinc-700"
              data-testid="clear-filters-button"
            >
              Clear Filters
            </Button>
          )}
        </div>

        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500 mx-auto"></div>
            <p className="mt-4 text-zinc-400">Loading problems...</p>
          </div>
        ) : problems.length > 0 ? (
          <div className="space-y-4">
            {problems.map((problem, index) => (
              <Card 
                key={problem.id} 
                className="bg-zinc-900/50 border-zinc-800 hover:border-cyan-500/50 transition-all cursor-pointer"
                onClick={() => navigate(`/problems/${problem.id}`)}
                data-testid={`problem-card-${index}`}
              >
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold text-lg mb-2">{problem.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge className={getDifficultyColor(problem.difficulty)}>
                          {problem.difficulty}
                        </Badge>
                        {problem.topics?.slice(0, 3).map((topic, i) => (
                          <Badge key={i} variant="outline" className="text-xs border-zinc-700">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button 
                      size="sm"
                      className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
                      data-testid={`solve-button-${index}`}
                    >
                      Solve
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-zinc-900/50 border-zinc-800">
            <CardContent className="py-16 text-center">
              <Code2 className="h-16 w-16 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-400 text-lg">No problems found</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Problems;
