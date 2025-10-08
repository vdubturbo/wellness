import React, { useState, useEffect, useCallback } from 'react';
import { X, Brain, Download, Copy, CheckCircle } from 'lucide-react';
import { LuxuryCardBackground } from './DecorativeElements';
import { OpenAIService, AnalysisResult } from '../services/openaiService';

interface AnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  moduleTitle: string;
  moduleId?: string; // Add module ID for precise prompt matching
  moduleType: 'dimensions' | 'modules' | 'general' | 'wins' | 'self-perception' | 'leadership' | 'values' | 'influence' | 'ten-reveals' | 'goals' | 'notes' | 'worry' | 'energy' | 'career';
  userData: any;
  userId: string;
}

const AnalysisModal: React.FC<AnalysisModalProps> = ({
  isOpen,
  onClose,
  moduleTitle,
  moduleId,
  moduleType,
  userData,
  userId
}) => {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const startAnalysis = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      console.log('AnalysisModal: Starting analysis for module:', {
        moduleTitle,
        moduleId,
        moduleType,
        userId,
        hasUserData: !!userData
      });

      const analysisRequest = {
        moduleType,
        moduleName: moduleTitle,
        moduleId, // Include module ID for precise prompt matching
        userData,
        userId
      };

      let result: AnalysisResult;

      // Always use real OpenAI with database prompts - no more mock/hardcoded data
      const isConfigured = OpenAIService.isConfigured();
      console.log('AnalysisModal: OpenAI configuration status:', isConfigured);

      if (!isConfigured) {
        throw new Error('OpenAI API key is required. Please set REACT_APP_OPENAI_API_KEY in your environment variables.');
      }

      console.log('AnalysisModal: Using real OpenAI service with database prompts');
      result = await OpenAIService.analyzeUserData(analysisRequest);

      console.log('AnalysisModal: Analysis completed successfully:', {
        resultId: result.id,
        contentLength: result.content.length
      });
      setAnalysis(result);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(err instanceof Error ? err.message : 'Failed to generate analysis');
    } finally {
      setLoading(false);
    }
  }, [moduleTitle, moduleId, moduleType, userData, userId]);

  // Reset state when modal opens
  useEffect(() => {
    if (isOpen) {
      console.log('AnalysisModal: Modal opened, resetting state and starting analysis');
      setAnalysis(null);
      setError(null);
      setCopied(false);
      startAnalysis();
    }
  }, [isOpen, startAnalysis]);

  const handleCopy = async () => {
    if (!analysis) return;

    try {
      await navigator.clipboard.writeText(analysis.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  };

  const handleDownload = () => {
    if (!analysis) return;

    const content = `# Analysis for ${moduleTitle}\n\nGenerated: ${new Date(analysis.created_at).toLocaleString()}\n\n${analysis.content}`;
    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${moduleTitle}-analysis-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRetry = () => {
    startAnalysis();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-charcoal/50 backdrop-blur-sm transition-opacity" onClick={onClose} />
      
      {/* Modal */}
      <div className="relative min-h-screen flex items-center justify-center p-4">
        <div className="relative w-full max-w-4xl max-h-[90vh] overflow-hidden">
          <LuxuryCardBackground variant="default" className="rounded-3xl shadow-luxury-lg">
            {/* Header */}
            <div className="flex items-center justify-between p-8 pb-6 border-b border-emerald/20">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-emerald-gradient rounded-xl">
                  <Brain className="h-6 w-6 text-warm-white" />
                </div>
                <div>
                  <h2 className="text-2xl font-serif font-bold text-charcoal">
                    AI Analysis
                  </h2>
                  <p className="text-charcoal/70 font-light">
                    {moduleTitle}
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-sage/20 transition-colors duration-200"
              >
                <X className="h-6 w-6 text-charcoal/60" />
              </button>
            </div>

            {/* Content */}
            <div className="p-8 max-h-[calc(90vh-200px)] overflow-y-auto">
              {loading && (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="relative">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald"></div>
                    <Brain className="absolute inset-0 m-auto h-6 w-6 text-emerald animate-pulse" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-medium text-charcoal mb-2">
                      Generating Your Analysis...
                    </p>
                    <p className="text-charcoal/70">
                      Our AI coach is reviewing your responses and creating personalized insights
                    </p>
                  </div>
                </div>
              )}

              {error && (
                <div className="text-center py-12">
                  <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-red-700 font-medium mb-2">Analysis Failed</p>
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                  <button
                    onClick={handleRetry}
                    className="px-6 py-3 bg-emerald-gradient text-warm-white rounded-xl shadow-emerald hover:shadow-luxury-lg transition-all duration-300"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {analysis && !loading && (
                <div className="space-y-6">
                  {/* Action Buttons */}
                  <div className="flex items-center justify-between pb-4 border-b border-emerald/20">
                    <div className="text-sm text-charcoal/60">
                      Generated {new Date(analysis.created_at).toLocaleString()}
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={handleCopy}
                        className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                          copied
                            ? 'bg-green-100 text-green-700 border border-green-200'
                            : 'bg-emerald/10 text-emerald border border-emerald/30 hover:bg-emerald/20'
                        }`}
                      >
                        {copied ? (
                          <>
                            <CheckCircle className="h-4 w-4" />
                            <span>Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex items-center space-x-2 px-4 py-2 bg-emerald/10 text-emerald border border-emerald/30 rounded-lg hover:bg-emerald/20 transition-colors duration-200"
                      >
                        <Download className="h-4 w-4" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>

                  {/* Analysis Content */}
                  <div className="prose prose-emerald max-w-none">
                    <div className="bg-warm-white border border-emerald/20 rounded-xl p-6">
                      <div 
                        className="text-charcoal leading-relaxed whitespace-pre-wrap"
                        style={{ fontSize: '15px', lineHeight: '1.7' }}
                      >
                        {analysis.content}
                      </div>
                    </div>
                  </div>

                  {/* Disclaimer */}
                  <div className="mt-8 p-4 bg-sage/10 border border-emerald/20 rounded-xl">
                    <p className="text-xs text-charcoal/70 leading-relaxed">
                      <strong>Disclaimer:</strong> This analysis is generated by AI based on your responses and is intended for guidance and reflection purposes. 
                      It should not replace professional coaching, therapy, or medical advice. Your journey is unique, and these insights are meant to support your personal growth and self-reflection.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            {analysis && !loading && (
              <div className="px-8 pb-8">
                <button
                  onClick={onClose}
                  className="w-full py-3 px-6 bg-emerald-gradient text-warm-white font-semibold rounded-xl shadow-emerald hover:shadow-luxury-lg hover:-translate-y-0.5 transition-all duration-300"
                >
                  Close Analysis
                </button>
              </div>
            )}
          </LuxuryCardBackground>
        </div>
      </div>
    </div>
  );
};

export default AnalysisModal;