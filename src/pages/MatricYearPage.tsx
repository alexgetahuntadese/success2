import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  ArrowLeft,
  BookOpen,
  AlertCircle,
  Calculator,
  Atom,
  FlaskConical,
  Dna,
  Languages,
  Landmark,
  Globe2,
  GraduationCap,
  ScrollText,
  Banknote,
  Lock,
  type LucideIcon,
} from 'lucide-react';
import { getMatricSubjectsForYear } from '@/data/matricExams';
import TopBar from '@/components/TopBar';
import StarField from '@/components/StarField';
import { FREE_MATRIC_SUBJECT_LIMIT, isFreeMatricSubject, getTrialAccess, isTrialExpired } from '@/lib/paymentAccess';
import { paymentService } from '@/services/supabaseServiceFixed';

const subjectIcons: Record<string, LucideIcon> = {
  Mathematics: Calculator,
  Physics: Atom,
  Chemistry: FlaskConical,
  Biology: Dna,
  English: Languages,
  Civics: Landmark,
  History: ScrollText,
  Geography: Globe2,
  Economics: Banknote,
  "Scholastic Aptitude Test": GraduationCap,
};

const MatricYearPage = () => {
  const { year, stream } = useParams<{ year: string; stream: string }>();
  const navigate = useNavigate();
  const yearNum = Number(year);
  const streamKey = stream ?? 'natural';
  const streamLabel = streamKey === 'social' ? 'Social Science' : 'Natural Science';
  const subjects = getMatricSubjectsForYear(yearNum, streamKey);
  const [premiumAccess, setPremiumAccess] = useState(false);

  useEffect(() => {
    const checkPremiumAccess = async () => {
      const trialAccess = getTrialAccess();
      const trialActive = trialAccess && !isTrialExpired(trialAccess);
      
      if (trialActive) {
        setPremiumAccess(true);
        return;
      }

      try {
        const submissions = await paymentService.listOwnSubmissions();
        const hasVerifiedPayment = submissions.some(s => s.status === 'verified');
        setPremiumAccess(hasVerifiedPayment);
      } catch (error) {
        console.error('Error checking premium access:', error);
        setPremiumAccess(false);
      }
    };

    checkPremiumAccess();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-violet-900 to-purple-950 pt-14 px-4 pb-4 md:p-8 md:pt-14 overflow-hidden relative">
      <StarField starCount={40} shootingCount={2} />
      <TopBar />

      <div className="max-w-4xl mx-auto relative z-10">
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/matric/${yearNum}`)}
            className="text-white/60 hover:text-white hover:bg-white/10"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-white">{yearNum} E.C. {streamLabel}</h1>
            <p className="text-white/50 text-sm mt-1">Select a subject to start practicing</p>
          </div>
        </div>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {subjects.map((subj, index) => {
            const hasQuestions = subj.questions.length > 0;
            const isFree = isFreeMatricSubject(index);
            const isLocked = !premiumAccess && !isFree && hasQuestions;
            const SubjectIcon = subjectIcons[subj.subject] ?? BookOpen;

            return (
              <Card
                key={subj.subject}
                className={`bg-white/[0.04] backdrop-blur-xl border-white/[0.08] transition-all duration-300 ${
                  hasQuestions && !isLocked
                    ? 'hover:bg-white/[0.08] hover:border-white/[0.15] cursor-pointer group'
                    : 'opacity-60'
                }`}
                onClick={() => {
                  if (!hasQuestions || isLocked) {
                    return;
                  }

                  navigate(`/matric/${yearNum}/${streamKey}/${subj.subject}`);
                }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <SubjectIcon className="h-6 w-6 text-white/70" />
                      <CardTitle className="text-white text-lg">{subj.subject}</CardTitle>
                    </div>
                    {isLocked && <Lock className="h-4 w-4 text-amber-400" />}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-1.5 text-sm text-white/50 mb-3">
                    <BookOpen className="h-4 w-4" />
                    <span>{subj.questions.length} questions</span>
                  </div>
                  {hasQuestions ? (
                    isLocked ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full border-amber-400/30 text-amber-300 hover:bg-amber-400/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate('/payment');
                        }}
                      >
                        <Lock className="h-4 w-4 mr-2" />
                        Unlock
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/matric/${yearNum}/${streamKey}/${subj.subject}`);
                        }}
                      >
                        Start Exam
                      </Button>
                    )
                  ) : (
                    <div className="flex items-center gap-1.5 text-white/30 text-xs">
                      <AlertCircle className="h-3.5 w-3.5" />
                      <span>Coming soon</span>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default MatricYearPage;
