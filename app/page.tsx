"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  CheckCircle,
  Circle,
  TrendingUp,
  Users,
  FileText,
  Target,
  Scale,
  Heart,
  Trophy,
  ChevronLeft,
  ChevronRight,
  BarChart3,
  AlertTriangle,
  CheckSquare,
  Save,
  FolderOpen,
  Plus,
  Trash2,
  MessageSquare,
} from "lucide-react"

interface MEDDPICCScore {
  metrics: number
  economicBuyer: number
  decisionCriteria: number
  decisionProcess: number
  paperProcess: number
  identifyPain: number
  champion: number
  competition: number
}

interface OpportunityData {
  id: string
  name: string
  company: string
  value: string
  stage: string
  createdAt: string
  lastModified: string
  notes: {
    metrics: string
    economicBuyer: string
    decisionCriteria: string
    decisionProcess: string
    paperProcess: string
    identifyPain: string
    champion: string
    competition: string
  }
}

interface AnalysisResult {
  overallScore: number
  recommendation: "pursue" | "caution" | "abort"
  criticalGaps: string[]
  strengths: string[]
  nextSteps: string[]
  detailedAnalysis: {
    [key: string]: {
      score: number
      status: "strong" | "weak" | "missing"
      impact: string
      questionsToAsk: string[]
      conversationFramework: string
      examples: string[]
    }
  }
}

interface SavedDeal {
  id: string
  opportunity: OpportunityData
  scores: MEDDPICCScore
  analysis?: AnalysisResult
}

const meddpicCriteria = [
  {
    key: "metrics" as keyof MEDDPICCScore,
    title: "Metrics",
    icon: TrendingUp,
    description: "Quantifiable business impact and ROI",
    questions: [
      "What specific metrics will this solution improve?",
      "What is the quantifiable business impact?",
      "How will success be measured?",
    ],
  },
  {
    key: "economicBuyer" as keyof MEDDPICCScore,
    title: "Economic Buyer",
    icon: Users,
    description: "Person with budget authority",
    questions: [
      "Who has the final budget authority?",
      "Have you identified the economic buyer?",
      "What is their involvement level?",
    ],
  },
  {
    key: "decisionCriteria" as keyof MEDDPICCScore,
    title: "Decision Criteria",
    icon: FileText,
    description: "How they will evaluate solutions",
    questions: [
      "What are their evaluation criteria?",
      "How will they compare vendors?",
      "What are the must-haves vs nice-to-haves?",
    ],
  },
  {
    key: "decisionProcess" as keyof MEDDPICCScore,
    title: "Decision Process",
    icon: Target,
    description: "Steps in their buying process",
    questions: [
      "What is their decision-making process?",
      "Who is involved in each step?",
      "What are the key milestones?",
    ],
  },
  {
    key: "paperProcess" as keyof MEDDPICCScore,
    title: "Paper Process",
    icon: Scale,
    description: "Legal and procurement requirements",
    questions: [
      "What legal/procurement steps are required?",
      "Are there compliance requirements?",
      "What contracts/approvals are needed?",
    ],
  },
  {
    key: "identifyPain" as keyof MEDDPICCScore,
    title: "Identify Pain",
    icon: Heart,
    description: "Business problems to solve",
    questions: [
      "What specific pain points exist?",
      "What is the cost of doing nothing?",
      "How urgent is solving this problem?",
    ],
  },
  {
    key: "champion" as keyof MEDDPICCScore,
    title: "Champion",
    icon: Trophy,
    description: "Internal advocate for your solution",
    questions: [
      "Who is your internal champion?",
      "Do they have influence and credibility?",
      "Are they actively selling for you internally?",
    ],
  },
  {
    key: "competition" as keyof MEDDPICCScore,
    title: "Competition",
    icon: Target,
    description: "Competitive landscape analysis",
    questions: [
      "Who are you competing against?",
      "What are your competitive advantages?",
      "How do you differentiate from alternatives?",
    ],
  },
]

export default function MEDDPICCApp() {
  const [currentView, setCurrentView] = useState<"deals" | "scoring">("deals")
  const [savedDeals, setSavedDeals] = useState<SavedDeal[]>([])
  const [currentDealId, setCurrentDealId] = useState<string | null>(null)

  const [scores, setScores] = useState<MEDDPICCScore>({
    metrics: 0,
    economicBuyer: 0,
    decisionCriteria: 0,
    decisionProcess: 0,
    paperProcess: 0,
    identifyPain: 0,
    champion: 0,
    competition: 0,
  })

  const [opportunity, setOpportunity] = useState<OpportunityData>({
    id: "",
    name: "",
    company: "",
    value: "",
    stage: "",
    createdAt: "",
    lastModified: "",
    notes: {
      metrics: "",
      economicBuyer: "",
      decisionCriteria: "",
      decisionProcess: "",
      paperProcess: "",
      identifyPain: "",
      champion: "",
      competition: "",
    },
  })

  const [activeTab, setActiveTab] = useState("overview")
  const [showAnalysis, setShowAnalysis] = useState(false)
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem("meddpicc-deals")
    if (saved) {
      setSavedDeals(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("meddpicc-deals", JSON.stringify(savedDeals))
  }, [savedDeals])

  const totalScore = Object.values(scores).reduce((sum, score) => sum + score, 0)
  const scorePercentage = Math.round((totalScore / 40) * 100)

  const updateScore = (criterion: keyof MEDDPICCScore, score: number) => {
    setScores((prev) => ({ ...prev, [criterion]: score }))
  }

  const updateNote = (criterion: keyof OpportunityData["notes"], note: string) => {
    setOpportunity((prev) => ({
      ...prev,
      notes: { ...prev.notes, [criterion]: note },
      lastModified: new Date().toISOString(),
    }))
  }

  const getScoreColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600"
    if (percentage >= 60) return "text-yellow-600"
    return "text-red-600"
  }

  const getScoreBadge = (percentage: number) => {
    if (percentage >= 80)
      return { label: "Strong", variant: "default" as const, className: "bg-green-100 text-green-800" }
    if (percentage >= 60)
      return { label: "Moderate", variant: "secondary" as const, className: "bg-yellow-100 text-yellow-800" }
    return { label: "Weak", variant: "destructive" as const, className: "bg-red-100 text-red-800" }
  }

  const goToNextCriterion = () => {
    const currentIndex = meddpicCriteria.findIndex((c) => c.key === activeTab)
    if (currentIndex < meddpicCriteria.length - 1) {
      setActiveTab(meddpicCriteria[currentIndex + 1].key)
    }
  }

  const goToPreviousCriterion = () => {
    const currentIndex = meddpicCriteria.findIndex((c) => c.key === activeTab)
    if (currentIndex > 0) {
      setActiveTab(meddpicCriteria[currentIndex - 1].key)
    }
  }

  const analyzeOpportunity = () => {
    const detailedAnalysis: AnalysisResult["detailedAnalysis"] = {}

    meddpicCriteria.forEach((criterion) => {
      const score = scores[criterion.key]
      let status: "strong" | "weak" | "missing" = "missing"
      let impact = ""
      let questionsToAsk: string[] = []
      let conversationFramework = ""
      let examples: string[] = []

      if (score >= 4) status = "strong"
      else if (score >= 2) status = "weak"
      else status = "missing"

      switch (criterion.key) {
        case "metrics":
          impact =
            score < 3
              ? "Without clear metrics, you can't demonstrate ROI or justify the investment. This is critical for economic buyer buy-in."
              : "Strong metrics foundation enables compelling business case."
          questionsToAsk = [
            "What specific KPIs are you trying to improve?",
            "What's the current baseline for these metrics?",
            "What would a 10% improvement be worth to your organization?",
            "How do you currently measure success in this area?",
          ]
          conversationFramework =
            "Use the 'Current State vs Future State' framework: Start with their current metrics, identify gaps, then quantify the future state value."
          examples = [
            "'You mentioned customer acquisition costs are high. What's your current CAC, and what would reducing it by 20% mean for your bottom line?'",
            "'If we could help you increase conversion rates from 2% to 3%, what would that additional 1% be worth annually?'",
            "'Walk me through how you currently track [specific metric] and what challenges you face with accuracy or timeliness.'",
          ]
          break
        case "economicBuyer":
          impact =
            score < 3
              ? "Without access to the economic buyer, you're selling to someone who can't say yes. This dramatically reduces win probability."
              : "Direct access to economic buyer accelerates decision-making."
          questionsToAsk = [
            "Who ultimately approves budgets of this size?",
            "What's their biggest concern about this type of investment?",
            "How involved are they typically in vendor selection?",
            "What would make them personally successful with this initiative?",
          ]
          conversationFramework =
            "Use the 'Stakeholder Mapping' approach: Map all influencers, identify the economic buyer, then create a strategy to reach them through your champion."
          examples = [
            "'I'd love to understand your approval process. For investments of this size, who typically needs to sign off?'",
            "'It sounds like [Name] would be the ultimate decision maker. What's the best way to get some time with them to understand their priorities?'",
            "'Help me understand - if we put together the perfect proposal, who needs to say yes for this to move forward?'",
          ]
          break
        case "decisionCriteria":
          impact =
            score < 3
              ? "Without knowing their evaluation criteria, you can't position your solution effectively or anticipate objections."
              : "Clear criteria understanding enables targeted positioning."
          questionsToAsk = [
            "What criteria will you use to evaluate different solutions?",
            "How will you weight different factors like cost vs. functionality?",
            "What would make one vendor clearly better than another?",
            "Are there any deal-breakers or must-haves?",
          ]
          conversationFramework =
            "Use the 'Criteria Discovery' method: Ask about their evaluation process, then help them think through criteria that favor your solution."
          examples = [
            "'Walk me through how you'll evaluate different options. What factors matter most?'",
            "'If you had to choose between a solution that's 20% cheaper vs. one that's easier to implement, which way would you lean?'",
            "'What would your ideal solution look like? What capabilities are absolutely essential vs. nice-to-have?'",
          ]
          break
        case "decisionProcess":
          impact =
            score < 3
              ? "Without understanding their process, you can't navigate the sale effectively or anticipate delays and roadblocks."
              : "Process clarity enables proactive sales navigation."
          questionsToAsk = [
            "What steps do you typically go through when making decisions like this?",
            "Who else needs to be involved in the evaluation?",
            "What could slow down or derail this process?",
            "When do you need to have a solution in place?",
          ]
          conversationFramework =
            "Use the 'Process Mapping' technique: Document each step, identify stakeholders, uncover potential obstacles, and create mutual action plans."
          examples = [
            "'Help me understand your typical buying process. What happens after we finish this evaluation?'",
            "'Who else will need to weigh in before you can move forward?'",
            "'What could cause delays in your decision timeline? How can we help prevent those?'",
          ]
          break
        case "paperProcess":
          impact =
            score < 3
              ? "Legal and procurement surprises can kill deals at the last minute. Understanding this early prevents late-stage obstacles."
              : "Clear paper process understanding prevents closing delays."
          questionsToAsk = [
            "What's your typical contract approval process?",
            "Are there specific legal or compliance requirements?",
            "How long does procurement typically take?",
            "What contract terms are non-negotiable?",
          ]
          conversationFramework =
            "Use the 'Risk Mitigation' approach: Identify all legal/procurement requirements early and address them proactively."
          examples = [
            "'What does your legal review process typically look like for vendor agreements?'",
            "'Are there any compliance requirements or security certifications we need to meet?'",
            "'How far in advance should we start the contract process to meet your timeline?'",
          ]
          break
        case "identifyPain":
          impact =
            score < 3
              ? "Without compelling pain, there's no urgency to buy. Weak pain points lead to 'no decision' outcomes."
              : "Strong pain identification creates buying urgency."
          questionsToAsk = [
            "What happens if you don't solve this problem?",
            "How much is this costing you currently?",
            "What's driving the urgency to address this now?",
            "Who else is impacted by this problem?",
          ]
          conversationFramework =
            "Use the 'Pain Amplification' method: Uncover the problem, quantify the impact, explore consequences of inaction, and create urgency."
          examples = [
            "'What's the cost of not solving this problem? Both financially and operationally?'",
            "'How is this impacting your team's ability to hit their goals?'",
            "'What would happen if you had to live with this problem for another year?'",
          ]
          break
        case "champion":
          impact =
            score < 3
              ? "Without a strong internal champion, you're fighting an uphill battle. Champions sell for you when you're not in the room."
              : "Strong champion provides internal advocacy and intelligence."
          questionsToAsk = [
            "Who internally would benefit most from solving this problem?",
            "Who has influence with the decision makers?",
            "What would make someone a hero for bringing in this solution?",
            "Who can help us navigate the internal politics?",
          ]
          conversationFramework =
            "Use the 'Champion Development' strategy: Identify potential champions, understand their motivations, provide them with tools to sell internally."
          examples = [
            "'Who internally would look like a hero if this project succeeds?'",
            "'What would you need from us to help build internal support for this initiative?'",
            "'Who else should we be talking to who might be excited about this solution?'",
          ]
          break
        case "competition":
          impact =
            score < 3
              ? "Without competitive intelligence, you can't differentiate effectively or anticipate competitor moves."
              : "Competitive awareness enables strategic positioning."
          questionsToAsk = [
            "What other solutions are you considering?",
            "What do you like/dislike about the alternatives?",
            "How are you thinking about build vs. buy vs. different vendors?",
            "What would make you choose one option over another?",
          ]
          conversationFramework =
            "Use the 'Competitive Positioning' framework: Understand all alternatives, identify your unique advantages, and position against weaknesses of competitors."
          examples = [
            "'What other options are you exploring to solve this problem?'",
            "'How are you thinking about the trade-offs between different approaches?'",
            "'What concerns do you have about [competitor] based on what you've seen so far?'",
          ]
          break
      }

      detailedAnalysis[criterion.key] = {
        score,
        status,
        impact,
        questionsToAsk,
        conversationFramework,
        examples,
      }
    })

    const criticalGaps = Object.entries(detailedAnalysis)
      .filter(([_, analysis]) => analysis.score < 3)
      .map(([key, _]) => meddpicCriteria.find((c) => c.key === key)?.title || key)

    const strengths = Object.entries(detailedAnalysis)
      .filter(([_, analysis]) => analysis.score >= 4)
      .map(([key, _]) => meddpicCriteria.find((c) => c.key === key)?.title || key)

    let recommendation: "pursue" | "caution" | "abort" = "abort"
    if (scorePercentage >= 75) recommendation = "pursue"
    else if (scorePercentage >= 50) recommendation = "caution"

    const nextSteps = [
      ...criticalGaps.map((gap) => `Address critical gap in ${gap}`),
      "Schedule follow-up meetings with key stakeholders",
      "Develop mutual action plan with timeline",
      "Prepare business case with quantified value",
    ]

    const analysisResult: AnalysisResult = {
      overallScore: scorePercentage,
      recommendation,
      criticalGaps,
      strengths,
      nextSteps,
      detailedAnalysis,
    }

    setAnalysis(analysisResult)
    setShowAnalysis(true)
  }

  const createNewDeal = () => {
    const newId = Date.now().toString()
    const newOpportunity: OpportunityData = {
      id: newId,
      name: "",
      company: "",
      value: "",
      stage: "",
      createdAt: new Date().toISOString(),
      lastModified: new Date().toISOString(),
      notes: {
        metrics: "",
        economicBuyer: "",
        decisionCriteria: "",
        decisionProcess: "",
        paperProcess: "",
        identifyPain: "",
        champion: "",
        competition: "",
      },
    }

    setOpportunity(newOpportunity)
    setScores({
      metrics: 0,
      economicBuyer: 0,
      decisionCriteria: 0,
      decisionProcess: 0,
      paperProcess: 0,
      identifyPain: 0,
      champion: 0,
      competition: 0,
    })
    setCurrentDealId(newId)
    setCurrentView("scoring")
    setActiveTab("overview")
    setShowAnalysis(false)
  }

  const saveDeal = () => {
    if (!opportunity.name.trim()) {
      alert("Please enter an opportunity name before saving")
      return
    }

    const dealToSave: SavedDeal = {
      id: currentDealId || Date.now().toString(),
      opportunity: {
        ...opportunity,
        lastModified: new Date().toISOString(),
      },
      scores,
      analysis: analysis || undefined,
    }

    setSavedDeals((prev) => {
      const existingIndex = prev.findIndex((deal) => deal.id === dealToSave.id)
      if (existingIndex >= 0) {
        const updated = [...prev]
        updated[existingIndex] = dealToSave
        return updated
      } else {
        return [...prev, dealToSave]
      }
    })

    alert("Deal saved successfully!")
  }

  const loadDeal = (deal: SavedDeal) => {
    setOpportunity(deal.opportunity)
    setScores(deal.scores)
    setAnalysis(deal.analysis || null)
    setCurrentDealId(deal.id)
    setCurrentView("scoring")
    setActiveTab("overview")
    setShowAnalysis(false)
  }

  const deleteDeal = (dealId: string) => {
    if (confirm("Are you sure you want to delete this deal?")) {
      setSavedDeals((prev) => prev.filter((deal) => deal.id !== dealId))
      if (currentDealId === dealId) {
        setCurrentView("deals")
      }
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "N/A"
    return new Date(dateString).toLocaleDateString()
  }

  const calculateDealScore = (dealScores: MEDDPICCScore) => {
    const total = Object.values(dealScores).reduce((sum, score) => sum + score, 0)
    return Math.round((total / 40) * 100)
  }

  if (currentView === "deals") {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-gray-900">My Deals</h1>
            <p className="text-gray-600">Manage your MEDDPICC scored opportunities</p>
          </div>

          <div className="flex justify-center">
            <Button onClick={createNewDeal} className="bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              New Opportunity
            </Button>
          </div>

          {savedDeals.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FolderOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">No deals yet</h3>
                <p className="text-gray-600 mb-4">Create your first opportunity to start scoring with MEDDPICC</p>
                <Button onClick={createNewDeal} variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Deal
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {savedDeals.map((deal) => {
                const dealScore = calculateDealScore(deal.scores)
                const scoreBadge = getScoreBadge(dealScore)
                return (
                  <Card key={deal.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <CardTitle className="text-lg">{deal.opportunity.name || "Untitled Opportunity"}</CardTitle>
                          <CardDescription>{deal.opportunity.company}</CardDescription>
                        </div>
                        <Badge className={scoreBadge.className}>{scoreBadge.label}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Value:</span>
                          <span className="font-medium">{deal.opportunity.value || "Not set"}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Stage:</span>
                          <span className="font-medium capitalize">{deal.opportunity.stage || "Not set"}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Score:</span>
                          <span className={`font-bold ${getScoreColor(dealScore)}`}>{dealScore}%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Modified:</span>
                          <span>{formatDate(deal.opportunity.lastModified)}</span>
                        </div>
                        <div className="flex gap-2 pt-2">
                          <Button onClick={() => loadDeal(deal)} size="sm" className="flex-1">
                            Open
                          </Button>
                          <Button onClick={() => deleteDeal(deal.id)} size="sm" variant="outline">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="text-center space-y-2 flex-1">
            <h1 className="text-3xl font-bold text-gray-900">MEDDPICC Scoring</h1>
            <p className="text-gray-600">Qualify and score your sales opportunities</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => setCurrentView("deals")} variant="outline">
              <FolderOpen className="h-4 w-4 mr-2" />
              My Deals
            </Button>
            <Button onClick={saveDeal} className="bg-green-600 hover:bg-green-700">
              <Save className="h-4 w-4 mr-2" />
              Save Deal
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Opportunity Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="opportunity-name">Opportunity Name</Label>
                <Input
                  id="opportunity-name"
                  value={opportunity.name}
                  onChange={(e) => setOpportunity((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter opportunity name"
                />
              </div>
              <div>
                <Label htmlFor="company">Company</Label>
                <Input
                  id="company"
                  value={opportunity.company}
                  onChange={(e) => setOpportunity((prev) => ({ ...prev, company: e.target.value }))}
                  placeholder="Company name"
                />
              </div>
              <div>
                <Label htmlFor="value">Deal Value</Label>
                <Input
                  id="value"
                  value={opportunity.value}
                  onChange={(e) => setOpportunity((prev) => ({ ...prev, value: e.target.value }))}
                  placeholder="$100,000"
                />
              </div>
              <div>
                <Label htmlFor="stage">Stage</Label>
                <Select
                  value={opportunity.stage}
                  onValueChange={(value) => setOpportunity((prev) => ({ ...prev, stage: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select stage" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="discovery">Discovery</SelectItem>
                    <SelectItem value="qualification">Qualification</SelectItem>
                    <SelectItem value="proposal">Proposal</SelectItem>
                    <SelectItem value="negotiation">Negotiation</SelectItem>
                    <SelectItem value="closed-won">Closed Won</SelectItem>
                    <SelectItem value="closed-lost">Closed Lost</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Overall MEDDPICC Score
              <div className="flex items-center gap-2">
                <Badge {...getScoreBadge(scorePercentage)}>{getScoreBadge(scorePercentage).label}</Badge>
                <Button onClick={analyzeOpportunity} variant="outline" size="sm" className="ml-2 bg-transparent">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Analyze
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">
                  <span className={getScoreColor(scorePercentage)}>{totalScore}</span>
                  <span className="text-gray-400">/40</span>
                </span>
                <span className={`text-2xl font-bold ${getScoreColor(scorePercentage)}`}>{scorePercentage}%</span>
              </div>
              <Progress value={scorePercentage} className="h-3" />
            </div>
          </CardContent>
        </Card>

        {showAnalysis && analysis && (
          <Card className="border-2 border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Deal Analysis & Action Plan
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className={`text-3xl font-bold ${getScoreColor(analysis.overallScore)}`}>
                    {analysis.overallScore}%
                  </div>
                  <div className="text-sm text-gray-600">Overall Score</div>
                </div>
                <div className="text-center">
                  <div
                    className={`text-lg font-semibold ${
                      analysis.recommendation === "pursue"
                        ? "text-green-600"
                        : analysis.recommendation === "caution"
                          ? "text-yellow-600"
                          : "text-red-600"
                    }`}
                  >
                    {analysis.recommendation.toUpperCase()}
                  </div>
                  <div className="text-sm text-gray-600">Recommendation</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-semibold text-red-600">{analysis.criticalGaps.length}</div>
                  <div className="text-sm text-gray-600">Critical Gaps</div>
                </div>
              </div>

              {analysis.criticalGaps.length > 0 && (
                <div className="bg-red-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4" />
                    Critical Gaps - Address Immediately
                  </h4>
                  <ul className="space-y-1">
                    {analysis.criticalGaps.map((gap, index) => (
                      <li key={index} className="text-red-700 text-sm">
                        • {gap}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.strengths.length > 0 && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                    <CheckSquare className="h-4 w-4" />
                    Strengths - Leverage These
                  </h4>
                  <ul className="space-y-1">
                    {analysis.strengths.map((strength, index) => (
                      <li key={index} className="text-green-700 text-sm">
                        • {strength}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="space-y-4">
                <h4 className="font-semibold text-gray-800 flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Detailed Action Plan & Conversation Frameworks
                </h4>
                {Object.entries(analysis.detailedAnalysis).map(([key, details]) => {
                  const criterion = meddpicCriteria.find((c) => c.key === key)
                  if (!criterion || details.status === "strong") return null

                  return (
                    <div key={key} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h5 className="font-semibold text-lg flex items-center gap-2">
                          <criterion.icon className="h-5 w-5 text-blue-600" />
                          {criterion.title}
                        </h5>
                        <Badge variant={details.status === "weak" ? "secondary" : "destructive"}>
                          {details.status === "weak" ? "Needs Work" : "Missing"}
                        </Badge>
                      </div>

                      <div className="bg-gray-50 p-3 rounded">
                        <p className="text-sm font-medium text-gray-800 mb-1">Why This Matters:</p>
                        <p className="text-sm text-gray-700">{details.impact}</p>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-800 mb-2">Questions to Ask:</p>
                        <ul className="space-y-1">
                          {details.questionsToAsk.map((question, idx) => (
                            <li key={idx} className="text-sm text-gray-700 pl-4 border-l-2 border-blue-200">
                              "{question}"
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-800 mb-1">Conversation Framework:</p>
                        <p className="text-sm text-gray-700 italic bg-blue-50 p-2 rounded">
                          {details.conversationFramework}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-800 mb-2">Example Conversation Starters:</p>
                        <ul className="space-y-2">
                          {details.examples.map((example, idx) => (
                            <li
                              key={idx}
                              className="text-sm text-gray-700 bg-green-50 p-2 rounded border-l-4 border-green-400"
                            >
                              {example}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )
                })}
              </div>

              <Button onClick={() => setShowAnalysis(false)} variant="outline" className="w-full">
                Close Analysis
              </Button>
            </CardContent>
          </Card>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-9">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            {meddpicCriteria.map((criterion) => (
              <TabsTrigger key={criterion.key} value={criterion.key} className="hidden lg:flex">
                {criterion.title.charAt(0)}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {meddpicCriteria.map((criterion) => {
                const IconComponent = criterion.icon
                const score = scores[criterion.key]
                return (
                  <Card
                    key={criterion.key}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setActiveTab(criterion.key)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <IconComponent className="h-8 w-8 text-blue-600" />
                        <div className="flex-1">
                          <h3 className="font-semibold text-sm">{criterion.title}</h3>
                          <div className="flex items-center space-x-2 mt-1">
                            <div className="flex space-x-1">
                              {[1, 2, 3, 4, 5].map((star) =>
                                star <= score ? (
                                  <CheckCircle key={star} className="h-4 w-4 text-green-600" />
                                ) : (
                                  <Circle key={star} className="h-4 w-4 text-gray-300" />
                                ),
                              )}
                            </div>
                            <span className="text-sm font-medium">{score}/5</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </TabsContent>

          {meddpicCriteria.map((criterion, index) => (
            <TabsContent key={criterion.key} value={criterion.key}>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <criterion.icon className="h-8 w-8 text-blue-600" />
                      <div>
                        <CardTitle>{criterion.title}</CardTitle>
                        <CardDescription>{criterion.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={goToPreviousCriterion} disabled={index === 0}>
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={goToNextCriterion}
                        disabled={index === meddpicCriteria.length - 1}
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <Label className="text-base font-semibold">Score (1-5)</Label>
                    <div className="flex space-x-2 mt-2">
                      {[1, 2, 3, 4, 5].map((score) => (
                        <Button
                          key={score}
                          variant={scores[criterion.key] >= score ? "default" : "outline"}
                          size="sm"
                          onClick={() => updateScore(criterion.key, score)}
                          className="w-12 h-12"
                        >
                          {score}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="text-base font-semibold">Key Questions</Label>
                    <ul className="mt-2 space-y-1">
                      {criterion.questions.map((question, index) => (
                        <li key={index} className="text-sm text-gray-600 flex items-start">
                          <span className="text-blue-600 mr-2">•</span>
                          {question}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <Label htmlFor={`notes-${criterion.key}`} className="text-base font-semibold">
                      Notes
                    </Label>
                    <Textarea
                      id={`notes-${criterion.key}`}
                      value={opportunity.notes[criterion.key]}
                      onChange={(e) => updateNote(criterion.key, e.target.value)}
                      placeholder={`Add your notes about ${criterion.title.toLowerCase()}...`}
                      className="mt-2"
                      rows={4}
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  )
}
