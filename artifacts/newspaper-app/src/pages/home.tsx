import React, { useState } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Sun, ExternalLink, Calendar, ChevronRight, X } from "lucide-react";
import { useRssFeeds, NEWSPAPERS, NewspaperConfig, FeedItem } from "@/hooks/use-rss-feeds";
import { useTheme } from "@/components/theme-provider";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { feeds } = useRssFeeds();
  const { theme, setTheme } = useTheme();
  const today = new Date(2026, 2, 30); // March 30, 2026 as per prompt
  const [selectedPaper, setSelectedPaper] = useState<NewspaperConfig | null>(null);

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col">
      {/* Masthead */}
      <header className="border-b-4 border-foreground py-6 px-4 md:px-8 flex flex-col items-center relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.05]" 
             style={{ backgroundImage: "url('data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E')" }}>
        </div>
        
        <div className="w-full max-w-7xl mx-auto flex justify-between items-start mb-4 relative z-10">
          <div className="flex flex-col text-xs font-sans tracking-widest text-muted-foreground uppercase">
            <span data-testid="text-date" className="flex items-center gap-1 font-medium text-foreground">
              <Calendar className="w-3.5 h-3.5" />
              {format(today, "EEEE, MMMM do, yyyy")}
            </span>
            <span className="mt-1">Digital Edition</span>
          </div>
          <button 
            data-testid="button-theme-toggle"
            onClick={toggleTheme}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border hover:bg-muted transition-all text-sm font-sans font-medium text-foreground"
            aria-label="Toggle dark mode"
          >
            {theme === "dark" ? (
              <>
                <Sun className="w-4 h-4" />
                <span className="hidden sm:inline">Light</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                <span className="hidden sm:inline">Dark</span>
              </>
            )}
          </button>
        </div>

        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-5xl md:text-7xl lg:text-8xl font-black font-serif text-center tracking-tighter relative z-10 my-2"
        >
          INDIA TODAY
        </motion.h1>
        
        <div className="w-full max-w-7xl mx-auto border-t border-border mt-4 pt-2 flex justify-center relative z-10">
          <p className="text-sm font-sans tracking-widest uppercase text-muted-foreground">
            The Front Pages &bull; Curated Headlines &bull; Real-time
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-10 relative">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 lg:gap-10">
          {NEWSPAPERS.map((paper, i) => (
            <NewspaperCard 
              key={paper.id} 
              paper={paper} 
              feedState={feeds[paper.id]} 
              index={i}
              onClick={() => setSelectedPaper(paper)}
            />
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8 mt-auto text-center font-sans text-xs text-muted-foreground">
        <p>&copy; {today.getFullYear()} India Today Digital Newsstand. Powered by RSS.</p>
      </footer>

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedPaper && (
          <FeedModal 
            paper={selectedPaper} 
            feedState={feeds[selectedPaper.id]} 
            onClose={() => setSelectedPaper(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function NewspaperCard({ 
  paper, 
  feedState, 
  index,
  onClick 
}: { 
  paper: NewspaperConfig; 
  feedState: any; 
  index: number;
  onClick: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.15, ease: [0.16, 1, 0.3, 1] }}
      className="group cursor-pointer flex h-full bg-card hover:bg-muted/30 transition-colors border border-border shadow-sm hover:shadow-md"
      onClick={onClick}
      data-testid={`card-newspaper-${paper.id}`}
    >
      <div 
        className="w-2.5 h-full shrink-0" 
        style={{ backgroundColor: paper.color }} 
      />
      <div className="p-6 md:p-8 flex-1 flex flex-col overflow-hidden">
        <div className="flex items-center gap-4 mb-6">
          <div 
            className="w-12 h-12 flex items-center justify-center rounded text-white font-serif font-bold text-xl shrink-0"
            style={{ backgroundColor: paper.color }}
          >
            {paper.logoText}
          </div>
          <h2 className="text-2xl font-serif font-bold text-card-foreground tracking-tight group-hover:underline decoration-2 underline-offset-4 leading-tight">
            {paper.name}
          </h2>
        </div>

        <div className="flex-1 flex flex-col gap-5">
          {!feedState || feedState.loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex flex-col gap-2">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-4/5" />
                <Skeleton className="h-3 w-1/4 mt-1" />
              </div>
            ))
          ) : feedState.error ? (
            <div className="py-8 text-center text-muted-foreground flex flex-col items-center justify-center bg-muted/50 rounded p-4">
              <span className="text-sm font-medium mb-1 text-destructive">Feed unavailable</span>
              <span className="text-xs">{feedState.error}</span>
            </div>
          ) : (
            feedState.data?.items.slice(0, 3).map((item: FeedItem, i: number) => (
              <article key={i} className="group/article flex flex-col gap-1.5 pb-5 border-b border-border/50 last:border-0 last:pb-0">
                <h3 className="text-lg md:text-xl font-serif font-medium leading-snug line-clamp-2 text-card-foreground group-hover/article:text-primary transition-colors">
                  {cleanText(item.title)}
                </h3>
                <span className="text-xs font-sans text-muted-foreground flex items-center gap-1.5">
                  {formatDate(item.pubDate)}
                </span>
              </article>
            ))
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-border flex items-center justify-between text-sm font-medium font-sans" style={{ color: paper.color }}>
          <span data-testid={`text-view-all-${paper.id}`}>View all stories</span>
          <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
        </div>
      </div>
    </motion.div>
  );
}

function FeedModal({ 
  paper, 
  feedState, 
  onClose 
}: { 
  paper: NewspaperConfig; 
  feedState: any; 
  onClose: () => void;
}) {
  return (
    <Dialog open={true} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] p-0 gap-0 overflow-hidden flex flex-col border-0 rounded-none md:rounded-lg shadow-2xl">
        <DialogHeader className="p-0 border-b-4" style={{ borderColor: paper.color }}>
          <div className="bg-card p-6 md:p-8 flex items-center justify-between relative">
            <div className="flex items-center gap-4">
              <div 
                className="w-14 h-14 flex items-center justify-center rounded text-white font-serif font-bold text-2xl"
                style={{ backgroundColor: paper.color }}
              >
                {paper.logoText}
              </div>
              <div>
                <DialogTitle className="text-3xl md:text-5xl font-serif font-black tracking-tight text-foreground">
                  {paper.name}
                </DialogTitle>
                <DialogDescription className="text-sm font-sans tracking-widest uppercase mt-1">
                  Top Stories
                </DialogDescription>
              </div>
            </div>
            <button 
              onClick={onClose}
              data-testid="button-close-modal"
              className="absolute right-6 top-6 p-2 rounded-full hover:bg-muted transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto bg-background p-6 md:p-8">
          <div className="max-w-3xl mx-auto flex flex-col gap-10">
            {!feedState || feedState.loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex flex-col gap-3">
                  <Skeleton className="h-8 w-full" />
                  <Skeleton className="h-8 w-3/4" />
                  <Skeleton className="h-20 w-full mt-2" />
                </div>
              ))
            ) : feedState.error ? (
              <div className="py-20 text-center text-muted-foreground flex flex-col items-center">
                <p className="text-lg mb-2">We couldn't load the stories for {paper.name}.</p>
                <p className="text-sm">{feedState.error}</p>
              </div>
            ) : (
              feedState.data?.items.map((item: FeedItem, i: number) => (
                <motion.article 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: i * 0.05 }}
                  key={i} 
                  className="flex flex-col gap-3 pb-10 border-b border-border last:border-0 last:pb-0"
                >
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="group inline-block"
                    data-testid={`link-article-title-${i}`}
                  >
                    <h3 className="text-2xl md:text-3xl font-serif font-bold leading-tight text-foreground group-hover:underline decoration-2 underline-offset-4 mb-2">
                      {cleanText(item.title)}
                    </h3>
                  </a>
                  
                  <div className="flex items-center gap-3 text-xs font-sans text-muted-foreground uppercase tracking-wider font-medium">
                    <span>{formatDate(item.pubDate)}</span>
                  </div>
                  
                  {item.description && (
                    <p className="text-base md:text-lg font-sans text-foreground/80 leading-relaxed max-w-none">
                      {cleanHtml(item.description)}
                    </p>
                  )}
                  
                  <a 
                    href={item.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-sans font-semibold hover:underline decoration-2 underline-offset-4 mt-2 self-start"
                    style={{ color: paper.color }}
                    data-testid={`link-article-readmore-${i}`}
                  >
                    Read Full Article
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </motion.article>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helpers
function cleanText(text: string) {
  if (!text) return "";
  return text
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ");
}

function cleanHtml(html: string) {
  if (!html) return "";
  // Extremely naive strip HTML tags and decode entities
  let text = html.replace(/<[^>]*>?/gm, '');
  return cleanText(text).slice(0, 200) + (text.length > 200 ? "..." : "");
}

function formatDate(dateString: string) {
  if (!dateString) return "";
  try {
    // Attempt to parse various RSS date formats
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
    return format(date, "MMM d, yyyy • h:mm a");
  } catch (e) {
    return dateString;
  }
}
