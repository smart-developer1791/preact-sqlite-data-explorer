import { useState, useEffect, useRef } from 'preact/hooks';
import { Database, Play, AlertCircle, Loader2, Table2, FileCode2, RefreshCw, Upload } from 'lucide-preact';
import initSqlJs, { type Database as SqlDatabase, type QueryExecResult, type SqlJsStatic } from 'sql.js';

export function App() {
  const [sqlJs, setSqlJs] = useState<SqlJsStatic | null>(null);
  const [db, setDb] = useState<SqlDatabase | null>(null);
  const [query, setQuery] = useState('SELECT * FROM employees;');
  const [results, setResults] = useState<QueryExecResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);
  const [dbInitMsg, setDbInitMsg] = useState('Initializing WebAssembly...');

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let mounted = true;

    async function initDB() {
      try {
        setDbInitMsg('Downloading SQLite WebAssembly...');
        // Fix: unconditionally load sql-wasm.wasm to prevent 404 on sql-wasm-browser.wasm
        const SQL = await initSqlJs({
          locateFile: () => `https://sql.js.org/dist/sql-wasm.wasm`
        });
        
        if (!mounted) return;
        setSqlJs(SQL);

        setDbInitMsg('Fetching sample SQL data...');
        const response = await fetch('/sample.sql');
        if (!response.ok) throw new Error('Failed to load sample.sql');
        const sqlScript = await response.text();

        setDbInitMsg('Populating database...');
        const database = new SQL.Database();
        database.run(sqlScript);

        if (mounted) {
          setDb(database);
          setLoading(false);
          // Run initial query
          try {
            const res = database.exec('SELECT * FROM employees;');
            setResults(res);
          } catch (e: any) {
            setError(e.message);
          }
        }
      } catch (err: any) {
        if (mounted) {
          setError(`Initialization error: ${err.message}`);
          setLoading(false);
        }
      }
    }

    initDB();

    return () => {
      mounted = false;
      if (db) db.close();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const executeQuery = () => {
    if (!db) return;
    setExecuting(true);
    setError(null);
    setResults([]);

    // Small timeout to allow UI to update to loading state for heavy queries
    setTimeout(() => {
      try {
        const res = db.exec(query);
        setResults(res);
        if (res.length === 0) {
           // Provide feedback for queries that don't return results (e.g. INSERT)
           setError("Query executed successfully, but returned 0 rows.");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setExecuting(false);
      }
    }, 10);
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    // Cmd/Ctrl + Enter to run query
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      executeQuery();
    }
  };

  const loadSampleQuery = (sample: string) => {
    setQuery(sample);
    setTimeout(() => {
      if (db) {
         try {
           const res = db.exec(sample);
           setResults(res);
           setError(null);
         } catch(err:any) {
           setError(err.message);
         }
      }
    }, 10);
  };

  const handleFileUpload = async (e: Event) => {
    const target = e.target as HTMLInputElement;
    const file = target.files?.[0];
    if (!file || !sqlJs) return;

    setLoading(true);
    setDbInitMsg(`Loading ${file.name}...`);
    try {
      if (db) db.close();
      
      let newDb;
      if (file.name.toLowerCase().endsWith('.sql')) {
        const text = await file.text();
        newDb = new sqlJs.Database();
        newDb.run(text);
      } else {
        const buffer = await file.arrayBuffer();
        newDb = new sqlJs.Database(new Uint8Array(buffer));
      }
      
      setDb(newDb);
      
      // Load tables list for a quick overview
      const masterQuery = "SELECT name, type FROM sqlite_master WHERE type='table' OR type='view';";
      setQuery(masterQuery);
      
      const res = newDb.exec(masterQuery);
      setResults(res);
      setError(null);
    } catch (err: any) {
      setError(`Failed to load database: ${err.message}`);
      setResults([]);
    } finally {
      setLoading(false);
      target.value = ''; // Reset file input
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col selection:bg-blue-200">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shrink-0">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-6 h-6 text-slate-700" />
            <h1 className="font-bold text-lg hidden sm:block">Preact SQLite Explorer</h1>
          </div>
          <div className="flex items-center gap-3">
             <input 
               type="file" 
               accept=".db,.sqlite,.sqlite3,.sql" 
               className="hidden" 
               ref={fileInputRef} 
               onChange={handleFileUpload} 
             />
             <button
               onClick={() => fileInputRef.current?.click()}
               disabled={!sqlJs || loading}
               className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium rounded-lg transition-colors disabled:opacity-50 border border-slate-200"
               title="Upload a custom SQLite database file (.db, .sqlite) or an SQL script (.sql)"
             >
               <Upload className="w-4 h-4" />
               <span className="hidden sm:inline">Load DB</span>
             </button>

             {loading ? (
                <span className="flex items-center gap-2 text-sm text-amber-600 font-medium bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span className="hidden sm:inline">{dbInitMsg}</span>
                </span>
             ) : (
                <span className="flex items-center gap-2 text-sm text-emerald-600 font-medium bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-200">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span className="hidden sm:inline">Database Ready</span>
                </span>
             )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Editor */}
        <div className="lg:col-span-5 flex flex-col gap-4">
           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="bg-slate-100/50 border-b border-slate-200 px-4 py-3 flex items-center justify-between">
                 <div className="flex items-center gap-2 font-semibold text-slate-700">
                    <FileCode2 className="w-4 h-4 text-blue-500" />
                    SQL Query
                 </div>
                 <span className="text-xs text-slate-400 font-medium">Ctrl + Enter to run</span>
              </div>
              <div className="p-1">
                 <textarea
                   value={query}
                   onInput={(e) => setQuery(e.currentTarget.value)}
                   onKeyDown={handleKeyDown}
                   disabled={loading || executing}
                   className="w-full h-48 sm:h-64 resize-none p-3 font-mono text-sm bg-slate-900 text-slate-50 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow disabled:opacity-50"
                   spellcheck={false}
                   placeholder="Enter SQL query here..."
                 />
              </div>
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
                 <button 
                    onClick={() => setQuery('')}
                    className="text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
                 >
                    Clear
                 </button>
                 <button
                    onClick={executeQuery}
                    disabled={loading || executing || !query.trim()}
                    className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm hover:shadow-blue-500/25"
                 >
                    {executing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    Run Query
                 </button>
              </div>
           </div>

           <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
              <h3 className="font-semibold text-slate-800 mb-3 text-sm uppercase tracking-wider">Sample Queries</h3>
              <div className="flex flex-col gap-2">
                 <SampleBtn onClick={() => loadSampleQuery("SELECT name, type FROM sqlite_master WHERE type='table' OR type='view';")} label="List All Tables & Views" />
                 <SampleBtn onClick={() => loadSampleQuery('SELECT * FROM employees;')} label="All Employees" />
                 <SampleBtn onClick={() => loadSampleQuery('SELECT department, COUNT(*) as count, AVG(salary) as avg_salary\nFROM employees\nGROUP BY department;')} label="Dept. Statistics" />
                 <SampleBtn onClick={() => loadSampleQuery('SELECT * FROM employee_details;')} label="Employee View (JOIN)" />
              </div>
           </div>
        </div>

        {/* Right Column: Results */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col min-h-[400px]">
           <div className="bg-slate-100/50 border-b border-slate-200 px-4 py-3 flex items-center gap-2 font-semibold text-slate-700">
              <Table2 className="w-4 h-4 text-blue-500" />
              Query Results
           </div>
           
           <div className="flex-1 overflow-auto p-0 bg-white relative">
              {loading && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-white/80 backdrop-blur-sm z-10">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-500" />
                    <p className="font-medium text-center px-4">{dbInitMsg}</p>
                 </div>
              )}
              
              {executing && (
                 <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 bg-white/50 backdrop-blur-sm z-10">
                    <Loader2 className="w-8 h-8 animate-spin mb-4 text-blue-500" />
                 </div>
              )}

              {error && error !== "Query executed successfully, but returned 0 rows." && (
                 <div className="m-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl flex items-start gap-3 shadow-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                       <h4 className="font-bold text-sm mb-1">Execution Error</h4>
                       <p className="text-sm font-mono break-all">{error}</p>
                    </div>
                 </div>
              )}
              
              {error === "Query executed successfully, but returned 0 rows." && results.length === 0 && (
                 <div className="m-4 bg-blue-50 border border-blue-200 text-blue-700 px-4 py-3 rounded-xl flex items-start gap-3 shadow-sm">
                    <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                    <p className="text-sm">{error}</p>
                 </div>
              )}

              {results.length > 0 && (
                 <div className="overflow-x-auto w-full">
                    {results.map((result: QueryExecResult, i: number) => (
                       <table key={i} className="w-full text-sm text-left whitespace-nowrap">
                          <thead className="text-xs text-slate-600 bg-slate-50 uppercase border-b border-slate-200">
                             <tr>
                                {result.columns.map((col: string, j: number) => (
                                   <th key={j} className="px-6 py-3 font-semibold tracking-wider">
                                      {col}
                                   </th>
                                ))}
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                             {result.values.map((row: any[], rowIndex: number) => (
                                <tr key={rowIndex} className="hover:bg-blue-50/50 transition-colors">
                                   {row.map((cell: any, cellIndex: number) => (
                                      <td key={cellIndex} className="px-6 py-3">
                                         {cell === null ? (
                                            <span className="text-slate-300 italic">NULL</span>
                                         ) : typeof cell === 'number' ? (
                                            <span className="text-blue-600 font-medium">{cell}</span>
                                         ) : (
                                            <span className="text-slate-700">{String(cell)}</span>
                                         )}
                                      </td>
                                   ))}
                                </tr>
                             ))}
                          </tbody>
                       </table>
                    ))}
                 </div>
              )}

              {!loading && !executing && results.length === 0 && !error && (
                 <div className="flex flex-col items-center justify-center h-full text-slate-400 p-8 min-h-[300px]">
                    <Database className="w-12 h-12 mb-4 opacity-20" />
                    <p>Run a query to see results</p>
                 </div>
              )}
           </div>
        </div>
      </main>
    </div>
  );
}

function SampleBtn({ onClick, label }: { onClick: () => void, label: string }) {
   return (
      <button 
         onClick={onClick}
         className="text-left px-4 py-2 text-sm text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg border border-transparent hover:border-blue-100 transition-colors"
      >
         {label}
      </button>
   )
}
