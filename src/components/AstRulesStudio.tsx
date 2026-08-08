import React, { useState } from "react";
import { Code2, Layers, Check, Copy, Settings2, Sparkles, Filter, ChevronRight, Sliders } from "lucide-react";

interface LanguageRuleSet {
  id: string;
  name: string;
  fileExt: string;
  parser: string;
  nodes: {
    nodeType: string;
    description: string;
    defaultAction: 'preserve' | 'collapse' | 'strip';
  }[];
  sampleInput: string;
}

const LANGUAGES_DATA: LanguageRuleSet[] = [
  {
    id: 'ts',
    name: 'TypeScript / JavaScript',
    fileExt: '.ts',
    parser: '@babel/parser (typescript)',
    nodes: [
      { nodeType: 'interface_declaration', description: 'Exported & Local Interface definitions', defaultAction: 'preserve' },
      { nodeType: 'type_alias_declaration', description: 'Type aliases and union types', defaultAction: 'preserve' },
      { nodeType: 'function_declaration', description: 'Function implementation body block', defaultAction: 'collapse' },
      { nodeType: 'method_definition', description: 'Class method implementation body', defaultAction: 'collapse' },
      { nodeType: 'comment', description: 'JSDoc and inline comments', defaultAction: 'strip' },
      { nodeType: 'export_statement', description: 'Module export wrappers', defaultAction: 'preserve' },
    ],
    sampleInput: `export interface UserProfile {
  id: string;
  email: string;
  role: 'admin' | 'user';
}

/** Internal authentication handler */
export async function authenticateUser(token: string): Promise<UserProfile> {
  const decoded = await jwtVerify(token, process.env.SECRET);
  const user = await db.users.findUnique({ where: { id: decoded.sub } });
  if (!user) throw new Error("User not found");
  logger.info(\`User authenticated: \${user.id}\`);
  return user;
}`
  },
  {
    id: 'jsx',
    name: 'JSX / React',
    fileExt: '.tsx',
    parser: '@babel/parser (jsx)',
    nodes: [
      { nodeType: 'interface_declaration', description: 'Exported & Local Interface definitions', defaultAction: 'preserve' },
      { nodeType: 'type_alias_declaration', description: 'Type aliases and union types', defaultAction: 'preserve' },
      { nodeType: 'function_declaration', description: 'Function implementation body block', defaultAction: 'collapse' },
      { nodeType: 'jsx_element', description: 'React JSX elements', defaultAction: 'preserve' },
      { nodeType: 'comment', description: 'JSDoc and inline comments', defaultAction: 'strip' },
      { nodeType: 'import_declaration', description: 'Module import declarations', defaultAction: 'preserve' },
    ],
    sampleInput: `export interface CardProps {
  title: string;
  onClick?: () => void;
}

// Button component with internal handler
export const Card = ({ title, onClick }: CardProps) => {
  const handleClick = () => {
    console.log('card clicked', title);
    onClick?.();
  };
  return (
    <div className="card" onClick={handleClick}>
      <h3>{title}</h3>
    </div>
  );
}`
  },
  {
    id: 'python',
    name: 'Python（规则参考）',
    fileExt: '.py',
    parser: '@babel/parser (TS) · Python 规则为规划蓝图',
    nodes: [
      { nodeType: 'class_definition', description: 'Class declarations and docstrings', defaultAction: 'preserve' },
      { nodeType: 'function_definition', description: 'Function and def method bodies', defaultAction: 'collapse' },
      { nodeType: 'decorated_definition', description: '@dataclass, @pytest.mark decorators', defaultAction: 'preserve' },
      { nodeType: 'type_alias', description: 'Type hints and dataclasses', defaultAction: 'preserve' },
      { nodeType: 'comment', description: '# Inline comments and docstrings', defaultAction: 'strip' },
    ],
    sampleInput: `@dataclass
class TokenMetrics:
    raw_tokens: int
    compressed_tokens: int
    ratio: float

def process_ast_pruning(code_text: str, target_ratio: float = 0.6) -> TokenMetrics:
    """Parses Python AST and strips internal statements."""
    tokens = len(code_text.split())
    # Heavy AST calculation
    pruned_tokens = int(tokens * (1.0 - target_ratio))
    return TokenMetrics(raw_tokens=tokens, compressed_tokens=pruned_tokens, ratio=target_ratio)`
  },
  {
    id: 'go',
    name: 'Go（规则参考）',
    fileExt: '.go',
    parser: '@babel/parser (TS) · Go 规则为规划蓝图',
    nodes: [
      { nodeType: 'type_declaration', description: 'Struct and interface definitions', defaultAction: 'preserve' },
      { nodeType: 'function_declaration', description: 'Function implementations', defaultAction: 'collapse' },
      { nodeType: 'method_declaration', description: 'Receiver method bodies (func (s *Service)...)', defaultAction: 'collapse' },
      { nodeType: 'comment', description: 'Line comments and pkg docs', defaultAction: 'strip' },
    ],
    sampleInput: `type CompressService interface {
	CompressAST(ctx context.Context, src []byte) ([]byte, error)
}

type ServiceImpl struct {
	logger *zap.Logger
}

func (s *ServiceImpl) CompressAST(ctx context.Context, src []byte) ([]byte, error) {
	if len(src) == 0 {
		return nil, errors.New("empty source")
	}
	s.logger.Info("Compressing AST")
	return src, nil
}`
  }
];

export const AstRulesStudio: React.FC = () => {
  const [selectedLangId, setSelectedLangId] = useState<string>('ts');
  const [copiedConfig, setCopiedConfig] = useState<boolean>(false);

  const activeLang = LANGUAGES_DATA.find(l => l.id === selectedLangId) || LANGUAGES_DATA[0];

  // User rule overrides
  const [ruleActions, setRuleActions] = useState<Record<string, 'preserve' | 'collapse' | 'strip'>>({});

  const getActionForNode = (nodeType: string, defaultAction: 'preserve' | 'collapse' | 'strip') => {
    return ruleActions[`${selectedLangId}:${nodeType}`] || defaultAction;
  };

  const handleToggleRule = (nodeType: string, newAction: 'preserve' | 'collapse' | 'strip') => {
    setRuleActions(prev => ({
      ...prev,
      [`${selectedLangId}:${nodeType}`]: newAction
    }));
  };

  const generatedConfigJson = JSON.stringify({
    "$schema": "https://contextforge.dev/rules.schema.json",
    "language": activeLang.name,
    "parser": activeLang.parser,
    "rules": activeLang.nodes.map(n => ({
      "nodeType": n.nodeType,
      "action": getActionForNode(n.nodeType, n.defaultAction),
      "description": n.description
    }))
  }, null, 2);

  const handleCopyConfig = () => {
    navigator.clipboard.writeText(generatedConfigJson);
    setCopiedConfig(true);
    setTimeout(() => setCopiedConfig(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Banner */}
      <div className="p-5 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-2">
        <div className="flex items-center gap-2">
          <Settings2 className="w-5 h-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Multi-Language AST Rule Studio</h2>
        </div>
        <p className="text-xs text-gray-400 leading-relaxed">
          定义各语言 <strong>AST 节点修剪行为</strong>（保留接口签名、坍缩函数体、剔除冗余注释）。
          当前引擎由 <strong>@babel/parser</strong> 驱动 TypeScript / JavaScript / JSX；Python 与 Go 规则为后续规划蓝图。
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left Language Selector & Rules List */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-widest block border-b border-white/5 pb-2">
              Select Programming Language
            </span>

            {/* Language Tabs */}
            <div className="flex flex-wrap gap-1.5">
              {LANGUAGES_DATA.map((lang) => (
                <button
                  key={lang.id}
                  onClick={() => setSelectedLangId(lang.id)}
                  className={`px-3 py-1.5 rounded text-xs font-mono transition-all border ${
                    selectedLangId === lang.id
                      ? 'bg-white/10 border-white/15 text-white font-semibold'
                      : 'bg-[#050506] border-white/10 text-gray-400 hover:text-gray-200'
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>

            {/* AST Node Actions Inspector */}
            <div className="pt-2 space-y-3">
              <span className="text-xs font-mono font-semibold text-gray-300 flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-400" /> AST Node Filter Rules:
              </span>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                {activeLang.nodes.map((node, idx) => {
                  const currentAction = getActionForNode(node.nodeType, node.defaultAction);
                  return (
                    <div key={idx} className="p-3 bg-[#050506] rounded border border-white/10 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <code className="font-mono text-emerald-400 font-semibold">{node.nodeType}</code>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-mono border uppercase font-bold ${
                          currentAction === 'preserve' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                          currentAction === 'collapse' ? 'bg-white/5 text-gray-300 border-white/10' :
                          'bg-rose-500/10 text-rose-400 border-rose-500/30'
                        }`}>
                          {currentAction}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400">{node.description}</p>

                      {/* Rule Action Buttons */}
                      <div className="flex gap-1 pt-1">
                        <button
                          onClick={() => handleToggleRule(node.nodeType, 'preserve')}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                            currentAction === 'preserve' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold' : 'bg-white/5 text-gray-500 border-white/5 hover:text-gray-300'
                          }`}
                        >
                          PRESERVE
                        </button>
                        <button
                          onClick={() => handleToggleRule(node.nodeType, 'collapse')}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                            currentAction === 'collapse' ? 'bg-white/20 text-white border-white/30 font-bold' : 'bg-white/5 text-gray-500 border-white/5 hover:text-gray-300'
                          }`}
                        >
                          COLLAPSE
                        </button>
                        <button
                          onClick={() => handleToggleRule(node.nodeType, 'strip')}
                          className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all ${
                            currentAction === 'strip' ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-bold' : 'bg-white/5 text-gray-500 border-white/5 hover:text-gray-300'
                          }`}
                        >
                          STRIP
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview & Config Output */}
        <div className="lg:col-span-7 space-y-4">
          {/* Sample AST Parser Simulation */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-emerald-400" />
                Sample Code Input ({activeLang.fileExt})
              </span>
              <span className="text-[10px] font-mono text-gray-500">{activeLang.parser}</span>
            </div>

            <pre className="p-3 font-mono text-xs bg-[#050506] text-gray-300 rounded border border-white/10 max-h-48 overflow-y-auto leading-relaxed">
              {activeLang.sampleInput}
            </pre>
          </div>

          {/* Generated contextforge.config.json */}
          <div className="p-4 rounded-xl bg-[#0c0c0e] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-white flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-400" />
                Generated Rules Config (contextforge.config.json)
              </span>

              <button
                onClick={handleCopyConfig}
                className="px-3 py-1 rounded bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 flex items-center gap-1.5 border border-white/10 transition-colors"
              >
                {copiedConfig ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedConfig ? "Copied Rules!" : "Copy Rules Config"}</span>
              </button>
            </div>

            <pre className="p-3 font-mono text-xs bg-[#050506] text-emerald-300 rounded border border-white/10 max-h-56 overflow-y-auto leading-relaxed">
              {generatedConfigJson}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
