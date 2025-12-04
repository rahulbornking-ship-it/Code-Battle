import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getProblem, submitCode, getSubmissions } from '../services/api';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import CodeEditor from '../components/CodeEditor';
import { toast } from 'sonner';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

const ProblemSolving = () => {
  const { problemId } = useParams();
  const [searchParams] = useSearchParams();
  const contestId = searchParams.get('contest');

  const [problem, setProblem] = useState(null);
  const [code, setCode] = useState('// Write your code here\n');
  const [language, setLanguage] = useState('python');
  const [result, setResult] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProblem();
    fetchSubmissions();
  }, [problemId]);

  const fetchProblem = async () => {
    try {
      const data = await getProblem(problemId);
      setProblem(data);
    } catch (error) {
      toast.error('Failed to fetch problem');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const filters = { problem_id: problemId };
      if (contestId) filters.contest_id = contestId;
      const data = await getSubmissions(filters);
      setSubmissions(data);
    } catch (error) {
      console.error('Failed to fetch submissions');
    }
  };

  const handleRun = async () => {
    setRunning(true);
    try {
      // Mock run - in production, this would test against sample cases
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Code executed successfully');
      setResult({
        verdict: 'AC',
        test_cases_passed: 3,
        total_test_cases: 3,
        message: 'All sample test cases passed'
      });
    } catch (error) {
      toast.error('Execution failed');
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const submissionData = {
        problem_id: problemId,
        contest_id: contestId,
        language,
        code
      };
      const response = await submitCode(submissionData);
      setResult(response);
      
      if (response.verdict === 'AC') {
        toast.success('Accepted! All test cases passed');
      } else {
        toast.error(`${response.verdict}: ${response.test_cases_passed}/${response.total_test_cases} passed`);
      }
      
      fetchSubmissions();
    } catch (error) {
      toast.error('Submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
      </div>
    );
  }

  if (!problem) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-400">Problem not found</p>
      </div>
    );
  }

  return (
    <div className="h-screen bg-zinc-950 flex flex-col">
      <div className="border-b border-zinc-800 bg-zinc-900/50 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-xl font-bold text-white" data-testid="problem-title">{problem.title}</h1>
          <div className="flex items-center gap-2">
            <Badge className={problem.difficulty === 'Easy' ? 'bg-green-500/10 text-green-400' : problem.difficulty === 'Medium' ? 'bg-yellow-500/10 text-yellow-400' : 'bg-red-500/10 text-red-400'}>
              {problem.difficulty}
            </Badge>
            {contestId && <Badge variant="outline">Contest Mode</Badge>}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <div className="h-full grid grid-cols-1 lg:grid-cols-2">
          {/* Problem Description */}
          <div className="overflow-y-auto border-r border-zinc-800 bg-zinc-950">
            <div className="p-6">
              <Tabs defaultValue="description">
                <TabsList className="bg-zinc-900 border border-zinc-800 mb-4">
                  <TabsTrigger value="description" data-testid="description-tab">Description</TabsTrigger>
                  <TabsTrigger value="submissions" data-testid="submissions-tab">Submissions</TabsTrigger>
                </TabsList>

                <TabsContent value="description" className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-3">Problem Statement</h3>
                    <div className="text-zinc-300 prose prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: problem.description.replace(/\n/g, '<br />') }} />
                  </div>

                  {problem.examples && problem.examples.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Examples</h3>
                      {problem.examples.map((example, i) => (
                        <Card key={i} className="bg-zinc-900/50 border-zinc-800 mb-3">
                          <CardContent className="pt-4">
                            <div className="space-y-2 font-mono text-sm">
                              <div>
                                <span className="text-zinc-500">Input:</span>
                                <pre className="text-cyan-400 mt-1">{example.input}</pre>
                              </div>
                              <div>
                                <span className="text-zinc-500">Output:</span>
                                <pre className="text-green-400 mt-1">{example.output}</pre>
                              </div>
                              {example.explanation && (
                                <div>
                                  <span className="text-zinc-500">Explanation:</span>
                                  <p className="text-zinc-300 mt-1">{example.explanation}</p>
                                </div>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  )}

                  {problem.constraints && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Constraints</h3>
                      <div className="text-zinc-300 font-mono text-sm" dangerouslySetInnerHTML={{ __html: problem.constraints.replace(/\n/g, '<br />') }} />
                    </div>
                  )}

                  {problem.topics && problem.topics.length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-white mb-3">Topics</h3>
                      <div className="flex flex-wrap gap-2">
                        {problem.topics.map((topic, i) => (
                          <Badge key={i} variant="outline" className="border-cyan-500/50 text-cyan-400">
                            {topic}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="submissions">
                  {submissions.length > 0 ? (
                    <div className="space-y-3">
                      {submissions.map((sub, i) => (
                        <Card key={i} className="bg-zinc-900/50 border-zinc-800" data-testid={`submission-card-${i}`}>
                          <CardContent className="py-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {sub.verdict === 'AC' ? (
                                  <CheckCircle className="h-5 w-5 text-green-500" />
                                ) : (
                                  <XCircle className="h-5 w-5 text-red-500" />
                                )}
                                <div>
                                  <p className="text-white font-medium">{sub.verdict}</p>
                                  <p className="text-xs text-zinc-500">
                                    {new Date(sub.created_at).toLocaleString()}
                                  </p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-sm text-zinc-400">{sub.language}</p>
                                {sub.time_taken && (
                                  <p className="text-xs text-zinc-500">{sub.time_taken}ms</p>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-zinc-400">
                      No submissions yet
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          </div>

          {/* Code Editor */}
          <div className="flex flex-col bg-zinc-950">
            <div className="flex-1">
              <CodeEditor
                code={code}
                setCode={setCode}
                language={language}
                setLanguage={setLanguage}
                onRun={handleRun}
                onSubmit={handleSubmit}
                running={running}
                submitting={submitting}
              />
            </div>

            {/* Result Panel */}
            {result && (
              <div className="border-t border-zinc-800 bg-zinc-900/50 p-4" data-testid="result-panel">
                <Card className={`border ${result.verdict === 'AC' ? 'border-green-500/50 bg-green-500/5' : 'border-red-500/50 bg-red-500/5'}`}>
                  <CardContent className="py-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {result.verdict === 'AC' ? (
                          <CheckCircle className="h-6 w-6 text-green-500" />
                        ) : (
                          <XCircle className="h-6 w-6 text-red-500" />
                        )}
                        <div>
                          <p className="text-white font-semibold">{result.verdict}</p>
                          <p className="text-sm text-zinc-400">
                            {result.test_cases_passed}/{result.total_test_cases} test cases passed
                          </p>
                        </div>
                      </div>
                      {result.time_taken && (
                        <div className="flex items-center gap-2 text-zinc-400">
                          <Clock className="h-4 w-4" />
                          <span>{result.time_taken}ms</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProblemSolving;
