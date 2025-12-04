import React from 'react';
import Editor from '@monaco-editor/react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Play, Send } from 'lucide-react';

const CodeEditor = ({ code, setCode, language, setLanguage, onRun, onSubmit, running, submitting }) => {
  const languageOptions = [
    { value: 'cpp', label: 'C++', monacoLang: 'cpp' },
    { value: 'java', label: 'Java', monacoLang: 'java' },
    { value: 'python', label: 'Python', monacoLang: 'python' },
    { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
  ];

  const currentLang = languageOptions.find(l => l.value === language) || languageOptions[0];

  return (
    <div className="h-full flex flex-col">
      <div className="flex items-center justify-between p-3 border-b border-zinc-800 bg-zinc-900/50">
        <Select value={language} onValueChange={setLanguage}>
          <SelectTrigger className="w-[180px] bg-zinc-900 border-zinc-700" data-testid="language-selector">
            <SelectValue placeholder="Select language" />
          </SelectTrigger>
          <SelectContent className="bg-zinc-900 border-zinc-700">
            {languageOptions.map(lang => (
              <SelectItem key={lang.value} value={lang.value} data-testid={`language-option-${lang.value}`}>
                {lang.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onRun}
            disabled={running || submitting}
            className="border-zinc-700 hover:bg-zinc-800"
            data-testid="run-code-button"
          >
            <Play className="h-4 w-4 mr-2" />
            {running ? 'Running...' : 'Run'}
          </Button>
          <Button
            size="sm"
            onClick={onSubmit}
            disabled={running || submitting}
            className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700"
            data-testid="submit-code-button"
          >
            <Send className="h-4 w-4 mr-2" />
            {submitting ? 'Submitting...' : 'Submit'}
          </Button>
        </div>
      </div>

      <div className="flex-1">
        <Editor
          height="100%"
          language={currentLang.monacoLang}
          value={code}
          onChange={setCode}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            lineNumbers: 'on',
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;
