import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/ThemeToggle";
import { trainingSchedule, proofDate, TrainingDay } from "@/data/trainingSchedule";
import { CheckCircle2, Circle, Calendar, Zap, Target, Flame, TrendingUp, BarChart3, Utensils } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function TrainingTracker() {
  const [completedDays, setCompletedDays] = useState<Set<string>>(new Set());
  const [activeWeek, setActiveWeek] = useState(0);

  // Load completed days from API and localStorage
  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const response = await fetch("/api/progress");
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          setCompletedDays(new Set(data));
          localStorage.setItem("completedTrainingDays", JSON.stringify(data));
          return;
        }
      } catch (error) {
        console.error("Failed to fetch from API, falling back to localStorage", error);
      }

      const saved = localStorage.getItem("completedTrainingDays");
      if (saved) {
        setCompletedDays(new Set(JSON.parse(saved)));
      }
    };

    fetchProgress();
  }, []);

  // Save completed days to API and localStorage
  const toggleDay = async (date: string) => {
    const newCompleted = new Set(completedDays);
    if (newCompleted.has(date)) {
      newCompleted.delete(date);
    } else {
      newCompleted.add(date);
    }
    
    const completedArray = Array.from(newCompleted);
    setCompletedDays(newCompleted);
    localStorage.setItem("completedTrainingDays", JSON.stringify(completedArray));

    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(completedArray),
      });
    } catch (error) {
      console.error("Failed to sync with server", error);
    }
  };

  // Calculate progress
  const totalDays = trainingSchedule.reduce((acc, week) => acc + week.days.length, 0);
  const progressPercentage = (completedDays.size / totalDays) * 100;

  // Calculate days until proof
  const today = new Date();
  const daysUntilProof = Math.ceil((proofDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  // Calculate week progress
  // Calculate week progress
  const currentWeek = trainingSchedule[activeWeek];
  const weekCompleted = currentWeek.days.filter((day) => completedDays.has(day.date)).length;
  const weekTotal = currentWeek.days.length;
  const weekProgressPercentage = (weekCompleted / weekTotal) * 100;

  // Prepare chart data
  const chartData = trainingSchedule.map(week => ({
    name: `Semana ${week.week}`,
    minutos: week.days.reduce((acc, day) => acc + day.minutes, 0),
  }));

  const renderTrainingDay = (day: TrainingDay) => {
    const isCompleted = completedDays.has(day.date);
    const isToday = new Date(day.date).toDateString() === today.toDateString();

    return (
      <div
        key={day.date}
        className={`p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${
          isCompleted
            ? "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-emerald-900/20 dark:to-green-900/20 border-green-300 dark:border-green-800"
            : isToday
              ? "bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-300 dark:border-blue-800 shadow-md"
              : "bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600"
        }`}
      >
        <div className="flex items-start gap-3">
          <button
            onClick={() => toggleDay(day.date)}
            className="mt-1 flex-shrink-0 focus:outline-none transition-transform hover:scale-110"
          >
            {isCompleted ? (
              <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
            ) : (
              <Circle className="w-6 h-6 text-gray-300 dark:text-slate-600" />
            )}
          </button>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <h4 className={`font-semibold text-base ${isCompleted ? "line-through text-gray-500 dark:text-gray-500" : "text-gray-900 dark:text-gray-100"}`}>
                {day.day}
              </h4>
              {isToday && <Badge className="bg-blue-600 dark:bg-blue-500">Hoje</Badge>}
              {isCompleted && <Badge className="bg-green-600 dark:bg-green-500">Concluído</Badge>}
            </div>
            <div className="space-y-1.5">
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold text-gray-900 dark:text-gray-100">🏃 Corrida:</span> {day.running}
              </p>
              {day.strength !== "-" && (
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  <span className="font-semibold text-gray-900 dark:text-gray-100">💪 Força:</span> {day.strength}
                </p>
              )}
              <p className="text-sm text-gray-700 dark:text-gray-300">
                <span className="font-semibold text-gray-900 dark:text-gray-100">🥗 Nutrição:</span> {day.nutrition}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 italic">{day.notes}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-10 shadow-sm transition-colors">
        <div className="container max-w-6xl mx-auto px-4 py-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Rastreador de Treinos
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">Backyard Ultra • 18 de Abril de 2026</p>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <div className="text-right bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 p-4 rounded-xl border border-blue-200 dark:border-slate-700">
                <div className="text-4xl font-bold text-blue-600 dark:text-blue-400">{daysUntilProof}</div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">dias até a prova</p>
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">Progresso Geral</span>
              <span className="text-sm font-bold text-gray-900 dark:text-gray-100 bg-blue-100 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                {completedDays.size} de {totalDays} treinos
              </span>
            </div>
            <div className="relative h-3 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-right">{Math.round(progressPercentage)}% concluído</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container max-w-6xl mx-auto px-4 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-white dark:bg-slate-900 border-0 shadow-md hover:shadow-lg transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Target className="w-4 h-4 text-green-600 dark:text-green-400" />
                Concluídos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 dark:text-green-400">{completedDays.size}</div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">de {totalDays} treinos</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-slate-900 border-0 shadow-md hover:shadow-lg transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                Taxa
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                {Math.round(progressPercentage)}%
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">do cronograma</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-slate-900 border-0 shadow-md hover:shadow-lg transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                Semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-orange-600 dark:text-orange-400">
                {weekCompleted}/{weekTotal}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">treinos concluídos</p>
            </CardContent>
          </Card>

          <Card className="bg-white dark:bg-slate-900 border-0 shadow-md hover:shadow-lg transition-all">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold text-gray-600 dark:text-gray-400 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                {trainingSchedule[activeWeek]?.week || 1}
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">de 4 semanas</p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs for Weeks */}
        <Tabs value={`week-${activeWeek}`} onValueChange={(v) => setActiveWeek(parseInt(v.split("-")[1]))}>
          <TabsList className="grid w-full grid-cols-4 mb-6 bg-white dark:bg-slate-900 p-1 rounded-lg shadow-sm border border-gray-200 dark:border-slate-800">
            {trainingSchedule.map((week, idx) => (
              <TabsTrigger
                key={idx}
                value={`week-${idx}`}
                className="text-xs sm:text-sm font-semibold data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white rounded-md transition-all"
              >
                Semana {week.week}
              </TabsTrigger>
            ))}
          </TabsList>

          {trainingSchedule.map((week, weekIdx) => (
            <TabsContent key={weekIdx} value={`week-${weekIdx}`}>
              <Card className="bg-white dark:bg-slate-900 border-0 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-slate-900 border-b border-gray-200 dark:border-slate-800">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <CardTitle className="text-2xl text-gray-900 dark:text-gray-100">Semana {week.week}</CardTitle>
                      <CardDescription className="text-base mt-1 text-gray-600 dark:text-gray-400">{week.focus}</CardDescription>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        {new Date(week.startDate).toLocaleDateString("pt-BR")} -{" "}
                        {new Date(week.endDate).toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Progresso da semana</span>
                      <span className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {weekCompleted}/{weekTotal}
                      </span>
                    </div>
                    <div className="relative h-2 bg-gray-200 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500 rounded-full"
                        style={{ width: `${weekProgressPercentage}%` }}
                      />
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3">
                    {week.days.map((day) => renderTrainingDay(day))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>

        {/* Volume Chart */}
        <Card className="mt-8 bg-white dark:bg-slate-900 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              Volume Semanal (Minutos)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fill: '#64748b', fontSize: 12 }}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(148, 163, 184, 0.1)' }}
                    contentStyle={{ 
                      borderRadius: '8px', 
                      border: 'none', 
                      boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                      backgroundColor: 'var(--tw-bg-opacity, #fff)',
                      color: 'var(--tw-text-opacity, #000)'
                    }}
                    itemStyle={{ color: 'inherit' }}
                  />
                  <Bar dataKey="minutos" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={index === activeWeek ? '#2563eb' : '#94a3b8'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Tips Section */}
        <Card className="mt-8 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-slate-800 dark:to-slate-900 border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2 text-gray-900 dark:text-gray-100">
              <Zap className="w-5 h-5 text-orange-600" />
              Dicas para o Sucesso
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex gap-3">
                <span className="text-2xl">🍽️</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Teste sua Nutrição</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Experimente sua estratégia de alimentação nos treinos longos</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">👟</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Equipamento Correto</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Use o mesmo equipamento que usará na prova</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">😴</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Priorize o Sono</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Durma bem, especialmente nas últimas semanas</p>
                </div>
              </div>
              <div className="flex gap-3">
                <span className="text-2xl">🧠</span>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-gray-100">Foco Mental</p>
                  <p className="text-sm text-gray-700 dark:text-gray-300">Pratique o foco em uma volta de cada vez</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Você está preparado! Confie no seu treinamento e aproveite a jornada. 🏃‍♂️
          </p>
        </div>
      </div>
    </div>
  );
}
