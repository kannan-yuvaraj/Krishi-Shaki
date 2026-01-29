import React, { useState, useMemo } from 'react';
import { MOCK_SCHEMES } from '../../constants';
import { Scheme } from '../../types';
import { Card, Button, Badge, Modal, Input } from '../ui/Common';
import { Search, ExternalLink, FileText, CheckSquare, Award, BookOpen, Info, Filter, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Scheme Detail Modal ---
const SchemeDetailModal: React.FC<{ isOpen: boolean; onClose: () => void; scheme: Scheme | null }> = ({ isOpen, onClose, scheme }) => {
  if (!scheme) return null;

  const DetailSection: React.FC<{ title: string; icon: React.ReactElement; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="border-t border-gray-100 pt-4 mt-4">
      <h4 className="font-semibold text-gray-800 flex items-center gap-2 mb-2">
        {/* FIX: Cast props to 'any' to resolve React.cloneElement typing issue with Lucide icons. */}
        {React.cloneElement(icon, { size: 18, className: "text-primary" } as any)} {title}
      </h4>
      {children}
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={scheme.name}>
      <div className="space-y-4">
        <p className="text-gray-600 text-sm leading-relaxed">{scheme.fullDescription}</p>
        <div className="flex flex-wrap gap-2">
          <Badge variant="info">{scheme.level}</Badge>
          <Badge variant="neutral">{scheme.category}</Badge>
          {scheme.cropTags?.map(tag => <Badge key={tag} variant="success">{tag}</Badge>)}
        </div>

        <DetailSection title="Key Benefits" icon={<Award />}>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {scheme.benefitsList.map((benefit, i) => <li key={i}>{benefit}</li>)}
          </ul>
        </DetailSection>

        <DetailSection title="Eligibility Criteria" icon={<CheckSquare />}>
          <p className="text-sm text-gray-600">{scheme.eligibilitySummary}</p>
        </DetailSection>

        <DetailSection title="Required Documents" icon={<FileText />}>
          <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
            {scheme.documentsList.map((doc, i) => <li key={i}>{doc}</li>)}
          </ul>
        </DetailSection>

        <DetailSection title="Application Process" icon={<BookOpen />}>
          <ol className="list-decimal list-inside space-y-1 text-sm text-gray-600">
            {scheme.applicationProcess.map((step, i) => <li key={i}>{step}</li>)}
          </ol>
        </DetailSection>

        <div className="!mt-6 p-3 bg-yellow-50 text-yellow-800 text-xs rounded-lg flex items-start gap-2 border border-yellow-100">
          <Info size={16} className="shrink-0 mt-0.5" />
          <span>Information sourced from official government portals. Please verify on the official website before applying. Last updated: {scheme.lastUpdated}</span>
        </div>
        
        <div className="pt-4 flex justify-end">
           <Button as="a" href={scheme.officialLink} target="_blank" rel="noopener noreferrer">
             Official Website <ExternalLink size={16} />
           </Button>
        </div>
      </div>
    </Modal>
  );
};


// --- Scheme Card ---
const SchemeCard: React.FC<{ scheme: Scheme; onViewDetails: () => void }> = ({ scheme, onViewDetails }) => {
  return (
    <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.3 }}
    >
      <Card className="flex flex-col h-full hover:shadow-lg transition-shadow border-t-4 border-t-primary">
          {scheme.isPotentiallyEligible && (
              <Badge variant="success" className="absolute top-4 right-4 !py-1">You may be eligible</Badge>
          )}
          <h3 className="text-lg font-bold text-gray-800 pr-28">{scheme.name}</h3>
          <div className="flex flex-wrap gap-2 my-3">
              <Badge variant="info">{scheme.level}</Badge>
              <Badge variant="neutral">{scheme.category}</Badge>
          </div>
          <p className="text-sm text-gray-600 flex-grow">{scheme.shortDescription}</p>
          
          <div className="my-4 p-3 bg-soft rounded-lg border border-green-100">
              <p className="text-xs text-primary font-semibold mb-1">Key Benefit</p>
              <p className="font-bold text-gray-800">{scheme.keyBenefit}</p>
          </div>

          <div className="mt-auto flex gap-2">
              <Button variant="outline" size="sm" className="flex-1 text-xs" onClick={onViewDetails}>
                  View Details
              </Button>
              <Button as="a" href={scheme.officialLink} target="_blank" rel="noopener noreferrer" variant="secondary" size="sm" className="flex-1 text-xs">
                  Official Website <ExternalLink size={14} className="ml-1" />
              </Button>
          </div>
      </Card>
    </motion.div>
  );
};

// --- Main Page Component ---
export const GovernmentSchemesPage: React.FC = () => {
    const [filters, setFilters] = useState({ type: 'all', state: 'all', search: '' });
    const [selectedScheme, setSelectedScheme] = useState<Scheme | null>(null);

    const handleFilterChange = (filterName: keyof typeof filters, value: string) => {
        setFilters(prev => ({ ...prev, [filterName]: value }));
    };

    const filteredSchemes = useMemo(() => {
        // In a real app, this logic would be on the backend.
        // Mocking eligibility and filtering on the client for demonstration.
        return MOCK_SCHEMES.filter(scheme => {
            const searchLower = filters.search.toLowerCase();
            const matchesSearch = filters.search === '' ||
                scheme.name.toLowerCase().includes(searchLower) ||
                scheme.shortDescription.toLowerCase().includes(searchLower) ||
                scheme.category.toLowerCase().includes(searchLower);

            const matchesType = filters.type === 'all' || scheme.category === filters.type;
            
            const matchesState = filters.state === 'all' ||
                (filters.state === 'Central' && scheme.level === 'Central') ||
                (filters.state === 'State' && scheme.level === 'State' && scheme.state === 'Kerala'); // Mocking farmer state as Kerala

            return matchesSearch && matchesType && matchesState;
        });
    }, [filters]);

    const schemeTypes = ['all', 'Income Support', 'Insurance', 'Subsidy', 'Credit / Loan', 'Crop-Specific'];
    const stateTypes = ['all', 'Central', 'State']; // Assuming farmer is from Kerala for state schemes

    return (
        <div className="animate-in fade-in duration-500">
            {/* Sticky Header with Filters */}
            <div className="sticky top-[68px] z-20 bg-bg/95 backdrop-blur-sm -mx-4 md:-mx-8 px-4 md:px-8 pt-6 pb-4 mb-6 border-b border-gray-200">
                <div className="mb-4">
                    <h1 className="text-3xl font-bold text-gray-800">Government Schemes</h1>
                    <p className="text-gray-500 mt-1">Official schemes to support farmers and agriculture.</p>
                </div>
                <div className="flex flex-col md:flex-row gap-4 items-center">
                    <div className="flex-1 w-full relative">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <Input 
                            className="pl-10 w-full !py-2"
                            placeholder="Search by scheme name or keyword..."
                            value={filters.search}
                            onChange={e => handleFilterChange('search', e.target.value)}
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row w-full md:w-auto gap-3">
                        <div className="relative w-full sm:w-auto">
                            <select
                                className="appearance-none w-full sm:w-48 px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-10"
                                value={filters.type}
                                onChange={e => handleFilterChange('type', e.target.value)}
                            >
                                {schemeTypes.map(type => <option key={type} value={type}>{type === 'all' ? 'All Types' : type}</option>)}
                            </select>
                            <ChevronDown size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                        <div className="relative w-full sm:w-auto">
                            <select
                                className="appearance-none w-full sm:w-48 px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all pr-10"
                                value={filters.state}
                                onChange={e => handleFilterChange('state', e.target.value)}
                            >
                                {stateTypes.map(type => <option key={type} value={type}>{type === 'all' ? 'All Levels' : type}</option>)}
                            </select>
                            <ChevronDown size={20} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                    </div>
                </div>
            </div>


            {/* Scheme List */}
            <div>
                <p className="text-sm text-gray-500 mb-4">Showing <strong>{filteredSchemes.length}</strong> of {MOCK_SCHEMES.length} schemes.</p>
                <AnimatePresence>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredSchemes.map(scheme => (
                            <SchemeCard key={scheme.id} scheme={scheme} onViewDetails={() => setSelectedScheme(scheme)} />
                        ))}
                    </div>
                </AnimatePresence>

                {filteredSchemes.length === 0 && (
                    <div className="text-center py-20 bg-gray-50 rounded-2xl">
                        <Filter size={40} className="mx-auto text-gray-400 mb-4" />
                        <h3 className="text-xl font-bold text-gray-700">No Schemes Found</h3>
                        <p className="text-gray-500 mt-2">Try adjusting your filters to find what you're looking for.</p>
                    </div>
                )}
            </div>

            <SchemeDetailModal 
                isOpen={!!selectedScheme}
                onClose={() => setSelectedScheme(null)}
                scheme={selectedScheme}
            />
        </div>
    );
};