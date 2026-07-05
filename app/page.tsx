'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Play, Pause, RotateCcw, CheckCircle, Clock, Target, Brain } from 'lucide-react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

interface Task {
  id: string;
  title: string;
  priority: 'Düşük' | 'Orta' | 'Yüksek';
  status: 'todo' | 'inprogress' | 'done';
  pomodoros: number;
}

interface Stats {
  completedToday: number;
  totalPomodoros: number;
  streak: number;
}

export default function FocusFlow() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState<'Düşük' | 'Orta' | 'Yüksek'>('Orta');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [currentMode, setCurrentMode] = useState<'work' | 'break'>('work');
  const [stats, setStats] = useState<Stats>({ completedToday: 0, totalPomodoros: 0, streak: 0 });
  const [aiFeedback, setAiFeedback] = useState('Bugün odaklanmaya hazır mısın?');
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);

  // Load from localStorage
  useEffect(() => {
    const savedTasks = localStorage.getItem('focusflow-tasks');
    if (savedTasks) setTasks(JSON.parse(savedTasks));

    const savedStats = localStorage.getItem('focusflow-stats');
    if (savedStats) setStats(JSON.parse(savedStats));
  }, []);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('focusflow-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('focusflow-stats', JSON.stringify(stats));
  }, [stats]);

  // Pomodoro Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  const handleTimerComplete = () => {
    const audio = new Audio('https://assets.mixkit.co/sfx/preview/2570/2570.wav'); // Notification sound
    audio.play();

    if (Notification.permission === 'granted') {
      new Notification(isBreak ? 'Mola Bitti!' : 'Pomodoro Tamamlandı!', {
        body: isBreak ? 'Çalışmaya dönme zamanı!' : 'Harika iş çıkardın, mola ver!',
      });
    }

    if (!isBreak) {
      setStats(prev => ({ ...prev, totalPomodoros: prev.totalPomodoros + 1 }));
      setAiFeedback('Harika! Bir Pomodoro daha tamamladın. Devam mı?');
    } else {
      setAiFeedback('Mola bitti. Yeni bir göreve odaklan!');
    }

    setIsBreak(!isBreak);
    setCurrentMode(isBreak ? 'work' : 'break');
    setTimeLeft(isBreak ? 25 * 60 : 5 * 60);
    setIsRunning(false);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const resetTimer = () => {
    setIsRunning(false);
    setTimeLeft(currentMode === 'work' ? 25 * 60 : 5 * 60);
  };

  const addTask = () => {
    if (!newTask.trim()) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask,
      priority,
      status: 'todo',
      pomodoros: 0,
    };
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const updateTaskStatus = (id: string, status: Task['status']) => {
    setTasks(tasks.map(task => 
      task.id === id ? { ...task, status } : task
    ));
    if (status === 'done') {
      setStats(prev => ({ ...prev, completedToday: prev.completedToday + 1 }));
    }
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(task => task.id !== id));
  };

  const onDragEnd = (result: any) => {
    if (!result.destination) return;

    const { source, destination } = result;
    const sourceStatus = source.droppableId as Task['status'];
    const destStatus = destination.droppableId as Task['status'];

    if (sourceStatus === destStatus) {
      return;
    }

    const task = tasks.find(t => t.id === result.draggableId);
    if (task) {
      updateTaskStatus(task.id, destStatus);
    }
  };

  // Mock AI Feedback updater
  useEffect(() => {
    const interval = setInterval(() => {
      const feedbacks = [
        'Bugün harika gidiyorsun! Birkaç görev daha tamamla.',
        'Biraz yavaşladın, 5 dakika mola vermek ister misin?',
        'Odak seviyesi yüksek! Lo-Fi çal ve devam et.',
        'Streak\'ini koru, mükemmelsin!',
      ];
      setAiFeedback(feedbacks[Math.floor(Math.random() * feedbacks.length)]);
    }, 45000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const toggleMusic = () => {
    setIsMusicPlaying(!isMusicPlaying);
    alert('Lo-Fi Müzik: Tarayıcıda çalınıyor (demo)');
  };

  const getPriorityColor = (p: string) => {
    switch (p) {
      case 'Yüksek': return 'text-red-400';
      case 'Orta': return 'text-yellow-400';
      case 'Düşük': return 'text-green-400';
      default: return 'text-slate-400';
    }
  };

  return (
    <div className="min-h-screen bg-[#0b111e] text-slate-200 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#00d2ff] rounded-full flex items-center justify-center">
              <Target className="w-6 h-6 text-black" />
            </div>
            <div>
              <h1 className="text-4xl font-bold tracking-tight">FocusFlow</h1>
              <p className="text-slate-400">AI Destekli Odak Asistanı</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-full">
              <Clock className="w-4 h-4" />
              <span>{stats.totalPomodoros} Pomodoro</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-full">
              <CheckCircle className="w-4 h-4" />
              <span>{stats.completedToday} Tamamlandı</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Task Management */}
          <div className="lg:col-span-5 space-y-6">
            {/* Add Task */}
            <div className="glass rounded-3xl p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" /> Yeni Görev
              </h2>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && addTask()}
                  placeholder="Görev başlığı..."
                  className="flex-1 bg-[#1a2338] border border-[#00d2ff]/20 rounded-2xl px-5 py-3 focus:outline-none focus:border-[#00d2ff]"
                />
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as any)}
                  className="bg-[#1a2338] border border-[#00d2ff]/20 rounded-2xl px-4 py-3 focus:outline-none"
                >
                  <option value="Düşük">Düşük</option>
                  <option value="Orta">Orta</option>
                  <option value="Yüksek">Yüksek</option>
                </select>
                <button
                  onClick={addTask}
                  className="bg-[#00d2ff] hover:bg-[#00b8e0] text-black px-6 py-3 rounded-2xl font-medium transition-all active:scale-95"
                >
                  Ekle
                </button>
              </div>
            </div>

            {/* Kanban */}
            <div className="glass rounded-3xl p-6">
              <h2 className="text-xl font-semibold mb-6">Görevler</h2>
              <DragDropContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(['todo', 'inprogress', 'done'] as const).map((status) => (
                    <Droppable key={status} droppableId={status}>
                      {(provided) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className="bg-[#1a2338]/50 rounded-2xl p-4 min-h-[400px]"
                        >
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="font-medium capitalize">
                              {status === 'todo' && 'Yapılacak'}
                              {status === 'inprogress' && 'Yapılıyor'}
                              {status === 'done' && 'Tamamlandı'}
                            </h3>
                            <span className="text-xs px-2.5 py-1 bg-white/10 rounded-full">
                              {tasks.filter(t => t.status === status).length}
                            </span>
                          </div>
                          {tasks
                            .filter(task => task.status === status)
                            .map((task, index) => (
                              <Draggable key={task.id} draggableId={task.id} index={index}>
                                {(provided) => (
                                  <div
                                    ref={provided.innerRef}
                                    {...provided.draggableProps}
                                    {...provided.dragHandleProps}
                                    className="glass mb-3 p-4 rounded-2xl card-hover group"
                                  >
                                    <div className="flex justify-between">
                                      <div>
                                        <p className="font-medium">{task.title}</p>
                                        <span className={`text-xs ${getPriorityColor(task.priority)}`}>
                                          {task.priority}
                                        </span>
                                      </div>
                                      <div className="flex gap-2">
                                        {status !== 'done' && (
                                          <button
                                            onClick={() => updateTaskStatus(task.id, status === 'todo' ? 'inprogress' : 'done')}
                                            className="text-[#00d2ff] hover:text-white"
                                          >
                                            <CheckCircle className="w-5 h-5" />
                                          </button>
                                        )}
                                        <button
                                          onClick={() => deleteTask(task.id)}
                                          className="text-red-400/70 hover:text-red-400 opacity-0 group-hover:opacity-100"
                                        >
                                          ✕
                                        </button>
                                      </div>
                                    </div>
                                    <div className="text-xs text-slate-500 mt-2 flex items-center gap-1">
                                      <Target className="w-3 h-3" /> {task.pomodoros} Pomodoro
                                    </div>
                                  </div>
                                )}
                              </Draggable>
                            ))}
                          {provided.placeholder}
                        </div>
                      )}
                    </Droppable>
                  ))}
                </div>
              </DragDropContext>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-7 space-y-6">
            {/* Timer */}
            <div className="glass rounded-3xl p-8 text-center">
              <div className="flex justify-center mb-6">
                <div className={`text-7xl font-mono font-semibold tracking-[4px] transition-all ${isRunning ? 'text-[#00d2ff]' : 'text-slate-400'}`}>
                  {formatTime(timeLeft)}
                </div>
              </div>

              <div className="flex justify-center gap-4 mb-8">
                <button
                  onClick={toggleTimer}
                  className="flex items-center gap-3 bg-[#00d2ff] hover:bg-[#00a8cc] text-black px-10 py-4 rounded-3xl font-semibold text-lg transition-all active:scale-95"
                >
                  {isRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6" />}
                  {isRunning ? 'Durdur' : 'Başlat'}
                </button>
                <button
                  onClick={resetTimer}
                  className="flex items-center gap-2 px-6 py-4 border border-white/20 hover:bg-white/5 rounded-3xl transition-all"
                >
                  <RotateCcw className="w-5 h-5" />
                </button>
              </div>

              <div className="flex justify-center gap-8 text-sm">
                <button 
                  onClick={() => { setCurrentMode('work'); setTimeLeft(25*60); setIsRunning(false); }}
                  className={`px-6 py-2 rounded-full transition ${currentMode === 'work' ? 'bg-[#00d2ff] text-black' : 'hover:bg-white/10'}`}
                >
                  Çalışma (25dk)
                </button>
                <button 
                  onClick={() => { setCurrentMode('break'); setTimeLeft(5*60); setIsRunning(false); }}
                  className={`px-6 py-2 rounded-full transition ${currentMode === 'break' ? 'bg-[#00d2ff] text-black' : 'hover:bg-white/10'}`}
                >
                  Mola (5dk)
                </button>
              </div>

              <button
                onClick={toggleMusic}
                className="mt-8 text-sm flex items-center gap-2 mx-auto px-5 py-2 border border-[#00d2ff]/30 hover:border-[#00d2ff] rounded-full"
              >
                🎵 Lo-Fi / Yağmur Sesi {isMusicPlaying ? 'Durdur' : 'Çal'}
              </button>
            </div>

            {/* AI */}
            <div className="glass rounded-3xl p-8">
              <div className="flex items-center gap-3 mb-6">
                <Brain className="w-8 h-8 text-[#00d2ff]" />
                <div>
                  <h3 className="text-2xl font-semibold">AI Performans Koçu</h3>
                  <p className="text-slate-400 text-sm">Gerçek zamanlı rehberlik</p>
                </div>
              </div>
              
              <div className="bg-[#1a2338] rounded-2xl p-6 text-lg leading-relaxed border border-[#00d2ff]/10">
                {aiFeedback}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                <div className="glass p-4 rounded-2xl">
                  <div className="text-[#00d2ff]">Streak</div>
                  <div className="text-3xl font-semibold">{stats.streak} gün</div>
                </div>
                <div className="glass p-4 rounded-2xl">
                  <div className="text-[#00d2ff]">Verimlilik</div>
                  <div className="text-3xl font-semibold">92%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
