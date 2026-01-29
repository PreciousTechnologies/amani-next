'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { UserPlusIcon } from '@heroicons/react/24/outline';

interface FormData {
  // Basic Information
  firstName: string;
  middleName: string;
  sirName: string;
  email: string;
  phone: string;
  gender: string;
  age: string;
  birthDate: string;
  birthPlace: string;

  // Geographic Information
  residence: string;
  street: string;
  houseNumber: string;
  houseDescription: string;
  houseStatus: string;
  postalAddress: string;

  // Personal Information
  marriageStatus: string;
  educationLevel: string;
  jobStatus: string;
  churchPosition: string;

  // Church Information
  attendedClasses: string;
  classLevel: string;
  believerId: string;
  registrationNumber: string;
  registrationDate: string;

  // Church Hierarchy
  countryId: string;
  regionId: string;
  districtId: string;
  serviceRegionId: string;
  centreId: string;
  areaId: string;
  zoneId: string;
  cellId: string;
}

interface GeographicEntity {
  id: number;
  name: string;
  code?: string;
}

export default function NewMemberPage() {
  const [loading, setLoading] = useState(false);
  const [countries, setCountries] = useState<GeographicEntity[]>([]);
  const [regions, setRegions] = useState<GeographicEntity[]>([]);
  const [districts, setDistricts] = useState<GeographicEntity[]>([]);
  const [serviceRegions, setServiceRegions] = useState<GeographicEntity[]>([]);
  const [centres, setCentres] = useState<GeographicEntity[]>([]);
  const [areas, setAreas] = useState<GeographicEntity[]>([]);
  const [zones, setZones] = useState<GeographicEntity[]>([]);
  const [cells, setCells] = useState<GeographicEntity[]>([]);

  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    middleName: '',
    sirName: '',
    email: '',
    phone: '',
    gender: '',
    age: '',
    birthDate: '',
    birthPlace: '',
    residence: '',
    street: '',
    houseNumber: '',
    houseDescription: '',
    houseStatus: '',
    postalAddress: '',
    marriageStatus: '',
    educationLevel: '',
    jobStatus: '',
    churchPosition: '',
    attendedClasses: '',
    classLevel: '',
    believerId: '',
    registrationNumber: '',
    registrationDate: '',
    countryId: '',
    regionId: '',
    districtId: '',
    serviceRegionId: '',
    centreId: '',
    areaId: '',
    zoneId: '',
    cellId: '',
  });

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    try {
      const response = await fetch('/api/admin/geography/countries');
      if (response.ok) {
        const data = await response.json();
        setCountries(data);
      }
    } catch (error) {
      console.error('Error fetching countries:', error);
    }
  };

  const fetchRegions = async (countryId: string) => {
    try {
      const response = await fetch(`/api/admin/geography/regions?countryId=${countryId}`);
      if (response.ok) {
        const data = await response.json();
        setRegions(data);
      }
    } catch (error) {
      console.error('Error fetching regions:', error);
    }
  };

  const fetchDistricts = async (regionId: string) => {
    try {
      const response = await fetch(`/api/admin/geography/districts?regionId=${regionId}`);
      if (response.ok) {
        const data = await response.json();
        setDistricts(data);
      }
    } catch (error) {
      console.error('Error fetching districts:', error);
    }
  };

  const fetchServiceRegions = async (districtId: string) => {
    try {
      const response = await fetch(`/api/admin/organization/regions?districtId=${districtId}`);
      if (response.ok) {
        const data = await response.json();
        setServiceRegions(data);
      }
    } catch (error) {
      console.error('Error fetching service regions:', error);
    }
  };

  const fetchCentres = async (serviceRegionId: string) => {
    try {
      const response = await fetch(`/api/admin/organization/centres?serviceRegionId=${serviceRegionId}`);
      if (response.ok) {
        const data = await response.json();
        setCentres(data);
      }
    } catch (error) {
      console.error('Error fetching centres:', error);
    }
  };

  const fetchAreas = async (centreId: string) => {
    try {
      const response = await fetch(`/api/admin/organization/areas?centreId=${centreId}`);
      if (response.ok) {
        const data = await response.json();
        setAreas(data);
      }
    } catch (error) {
      console.error('Error fetching areas:', error);
    }
  };

  const fetchZones = async (areaId: string) => {
    try {
      const response = await fetch(`/api/zones?areaId=${areaId}`);
      if (response.ok) {
        const data = await response.json();
        setZones(data);
      }
    } catch (error) {
      console.error('Error fetching zones:', error);
    }
  };

  const fetchCells = async (zoneId: string) => {
    try {
      const response = await fetch(`/api/cells?zoneId=${zoneId}`);
      if (response.ok) {
        const data = await response.json();
        setCells(data);
      }
    } catch (error) {
      console.error('Error fetching cells:', error);
    }
  };

  const handleGeographicChange = async (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));

    // Reset dependent fields
    if (field === 'countryId') {
      setFormData(prev => ({
        ...prev,
        regionId: '',
        districtId: '',
        serviceRegionId: '',
        centreId: '',
        areaId: '',
        zoneId: '',
        cellId: '',
      }));
      setRegions([]);
      setDistricts([]);
      setServiceRegions([]);
      setCentres([]);
      setAreas([]);
      setZones([]);
      setCells([]);
      if (value) fetchRegions(value);
    } else if (field === 'regionId') {
      setFormData(prev => ({
        ...prev,
        districtId: '',
        serviceRegionId: '',
        centreId: '',
        areaId: '',
        zoneId: '',
        cellId: '',
      }));
      setDistricts([]);
      setServiceRegions([]);
      setCentres([]);
      setAreas([]);
      setZones([]);
      setCells([]);
      if (value) fetchDistricts(value);
    } else if (field === 'districtId') {
      setFormData(prev => ({
        ...prev,
        serviceRegionId: '',
        centreId: '',
        areaId: '',
        zoneId: '',
        cellId: '',
      }));
      setServiceRegions([]);
      setCentres([]);
      setAreas([]);
      setZones([]);
      setCells([]);
      if (value) fetchServiceRegions(value);
    } else if (field === 'serviceRegionId') {
      setFormData(prev => ({
        ...prev,
        centreId: '',
        areaId: '',
        zoneId: '',
        cellId: '',
      }));
      setCentres([]);
      setAreas([]);
      setZones([]);
      setCells([]);
      if (value) fetchCentres(value);
    } else if (field === 'centreId') {
      setFormData(prev => ({
        ...prev,
        areaId: '',
        zoneId: '',
        cellId: '',
      }));
      setAreas([]);
      setZones([]);
      setCells([]);
      if (value) fetchAreas(value);
    } else if (field === 'areaId') {
      setFormData(prev => ({
        ...prev,
        zoneId: '',
        cellId: '',
      }));
      setZones([]);
      setCells([]);
      if (value) fetchZones(value);
    } else if (field === 'zoneId') {
      setFormData(prev => ({
        ...prev,
        cellId: '',
      }));
      setCells([]);
      if (value) fetchCells(value);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate required fields
      if (!formData.firstName || !formData.sirName || !formData.email || !formData.phone) {
        toast.error('Please fill in all required fields');
        setLoading(false);
        return;
      }

      const memberData = {
        name: `${formData.firstName} ${formData.middleName} ${formData.sirName}`.trim(),
        firstName: formData.firstName,
        middleName: formData.middleName || null,
        sirName: formData.sirName,
        email: formData.email,
        phone: formData.phone,
        gender: formData.gender || null,
        age: formData.age ? parseInt(formData.age) : null,
        birthDate: formData.birthDate ? new Date(formData.birthDate) : null,
        birthPlace: formData.birthPlace || null,
        residence: formData.residence || null,
        street: formData.street || null,
        houseNumber: formData.houseNumber || null,
        houseDescription: formData.houseDescription || null,
        houseStatus: formData.houseStatus || null,
        postalAddress: formData.postalAddress || null,
        marriageStatus: formData.marriageStatus || null,
        educationLevel: formData.educationLevel || null,
        jobStatus: formData.jobStatus || null,
        churchPosition: formData.churchPosition || null,
        attendedClasses: formData.attendedClasses || null,
        classLevel: formData.classLevel || null,
        believerId: formData.believerId ? parseInt(formData.believerId) : null,
        registrationNumber: formData.registrationNumber || null,
        registrationDate: formData.registrationDate ? new Date(formData.registrationDate) : null,
        countryId: formData.countryId ? parseInt(formData.countryId) : null,
        regionId: formData.regionId ? parseInt(formData.regionId) : null,
        districtId: formData.districtId ? parseInt(formData.districtId) : null,
        serviceRegionId: formData.serviceRegionId ? parseInt(formData.serviceRegionId) : null,
        centreId: formData.centreId ? parseInt(formData.centreId) : null,
        areaId: formData.areaId ? parseInt(formData.areaId) : null,
        zoneId: formData.zoneId ? parseInt(formData.zoneId) : null,
        cellId: formData.cellId ? parseInt(formData.cellId) : null,
      };

      const response = await fetch('/api/members', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(memberData),
      });

      if (response.ok) {
        toast.success('Member registered successfully!');
        // Reset form
        setFormData({
          firstName: '',
          middleName: '',
          sirName: '',
          email: '',
          phone: '',
          gender: '',
          age: '',
          birthDate: '',
          birthPlace: '',
          residence: '',
          street: '',
          houseNumber: '',
          houseDescription: '',
          houseStatus: '',
          postalAddress: '',
          marriageStatus: '',
          educationLevel: '',
          jobStatus: '',
          churchPosition: '',
          attendedClasses: '',
          classLevel: '',
          believerId: '',
          registrationNumber: '',
          registrationDate: '',
          countryId: '',
          regionId: '',
          districtId: '',
          serviceRegionId: '',
          centreId: '',
          areaId: '',
          zoneId: '',
          cellId: '',
        });
        setRegions([]);
        setDistricts([]);
        setServiceRegions([]);
        setCentres([]);
        setAreas([]);
        setZones([]);
        setCells([]);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to register member');
      }
    } catch (error) {
      console.error('Error registering member:', error);
      toast.error('Error registering member');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Register New Member
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Complete member registration with comprehensive personal and church information.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-8 space-y-8">
        {/* Basic Information */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="firstName" className="block text-sm font-medium text-gray-700">
                  First Name *
                </label>
                <input
                  type="text"
                  id="firstName"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label htmlFor="middleName" className="block text-sm font-medium text-gray-700">
                  Middle Name
                </label>
                <input
                  type="text"
                  id="middleName"
                  value={formData.middleName}
                  onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="sirName" className="block text-sm font-medium text-gray-700">
                  Sir Name *
                </label>
                <input
                  type="text"
                  id="sirName"
                  value={formData.sirName}
                  onChange={(e) => setFormData({ ...formData, sirName: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email *
                </label>
                <input
                  type="email"
                  id="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone *
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  required
                />
              </div>

              <div>
                <label htmlFor="gender" className="block text-sm font-medium text-gray-700">
                  Gender
                </label>
                <select
                  id="gender"
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Gender</option>
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="age" className="block text-sm font-medium text-gray-700">
                  Age
                </label>
                <input
                  type="number"
                  id="age"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="birthDate" className="block text-sm font-medium text-gray-700">
                  Birth Date
                </label>
                <input
                  type="date"
                  id="birthDate"
                  value={formData.birthDate}
                  onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="birthPlace" className="block text-sm font-medium text-gray-700">
                  Birth Place
                </label>
                <input
                  type="text"
                  id="birthPlace"
                  value={formData.birthPlace}
                  onChange={(e) => setFormData({ ...formData, birthPlace: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Geographic Information */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Geographic Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="residence" className="block text-sm font-medium text-gray-700">
                  Residence
                </label>
                <input
                  type="text"
                  id="residence"
                  value={formData.residence}
                  onChange={(e) => setFormData({ ...formData, residence: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="street" className="block text-sm font-medium text-gray-700">
                  Street
                </label>
                <input
                  type="text"
                  id="street"
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="houseNumber" className="block text-sm font-medium text-gray-700">
                  House Number
                </label>
                <input
                  type="text"
                  id="houseNumber"
                  value={formData.houseNumber}
                  onChange={(e) => setFormData({ ...formData, houseNumber: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="houseDescription" className="block text-sm font-medium text-gray-700">
                  House Description
                </label>
                <input
                  type="text"
                  id="houseDescription"
                  value={formData.houseDescription}
                  onChange={(e) => setFormData({ ...formData, houseDescription: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="houseStatus" className="block text-sm font-medium text-gray-700">
                  House Status
                </label>
                <select
                  id="houseStatus"
                  value={formData.houseStatus}
                  onChange={(e) => setFormData({ ...formData, houseStatus: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select House Status</option>
                  <option value="OWNED">Owned</option>
                  <option value="RENTED">Rented</option>
                  <option value="FAMILY">Family House</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="postalAddress" className="block text-sm font-medium text-gray-700">
                  Postal Address
                </label>
                <input
                  type="text"
                  id="postalAddress"
                  value={formData.postalAddress}
                  onChange={(e) => setFormData({ ...formData, postalAddress: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Personal Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="marriageStatus" className="block text-sm font-medium text-gray-700">
                  Marriage Status
                </label>
                <select
                  id="marriageStatus"
                  value={formData.marriageStatus}
                  onChange={(e) => setFormData({ ...formData, marriageStatus: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Marriage Status</option>
                  <option value="SINGLE">Single</option>
                  <option value="MARRIED">Married</option>
                  <option value="DIVORCED">Divorced</option>
                  <option value="WIDOWED">Widowed</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="educationLevel" className="block text-sm font-medium text-gray-700">
                  Education Level
                </label>
                <select
                  id="educationLevel"
                  value={formData.educationLevel}
                  onChange={(e) => setFormData({ ...formData, educationLevel: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Education Level</option>
                  <option value="NONE">None</option>
                  <option value="PRIMARY">Primary</option>
                  <option value="SECONDARY">Secondary</option>
                  <option value="DIPLOMA">Diploma</option>
                  <option value="DEGREE">Degree</option>
                  <option value="MASTERS">Masters</option>
                  <option value="PHD">PhD</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="jobStatus" className="block text-sm font-medium text-gray-700">
                  Job Status
                </label>
                <select
                  id="jobStatus"
                  value={formData.jobStatus}
                  onChange={(e) => setFormData({ ...formData, jobStatus: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Job Status</option>
                  <option value="EMPLOYED">Employed</option>
                  <option value="SELF_EMPLOYED">Self Employed</option>
                  <option value="UNEMPLOYED">Unemployed</option>
                  <option value="STUDENT">Student</option>
                  <option value="RETIRED">Retired</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="churchPosition" className="block text-sm font-medium text-gray-700">
                  Church Position
                </label>
                <select
                  id="churchPosition"
                  value={formData.churchPosition}
                  onChange={(e) => setFormData({ ...formData, churchPosition: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Church Position</option>
                  <option value="MEMBER">Member</option>
                  <option value="DEACON">Deacon</option>
                  <option value="ELDER">Elder</option>
                  <option value="PASTOR">Pastor</option>
                  <option value="BISHOP">Bishop</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="attendedClasses" className="block text-sm font-medium text-gray-700">
                  Attended Classes
                </label>
                <input
                  type="text"
                  id="attendedClasses"
                  value={formData.attendedClasses}
                  onChange={(e) => setFormData({ ...formData, attendedClasses: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., Discipleship, Leadership"
                />
              </div>

              <div>
                <label htmlFor="classLevel" className="block text-sm font-medium text-gray-700">
                  Class Level
                </label>
                <input
                  type="text"
                  id="classLevel"
                  value={formData.classLevel}
                  onChange={(e) => setFormData({ ...formData, classLevel: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  placeholder="e.g., Advanced, Beginner"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Church Information */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Church Information</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="believerId" className="block text-sm font-medium text-gray-700">
                  Believer ID
                </label>
                <input
                  type="number"
                  id="believerId"
                  value={formData.believerId}
                  onChange={(e) => setFormData({ ...formData, believerId: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="registrationNumber" className="block text-sm font-medium text-gray-700">
                  Registration Number
                </label>
                <input
                  type="text"
                  id="registrationNumber"
                  value={formData.registrationNumber}
                  onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="registrationDate" className="block text-sm font-medium text-gray-700">
                  Registration Date
                </label>
                <input
                  type="date"
                  id="registrationDate"
                  value={formData.registrationDate}
                  onChange={(e) => setFormData({ ...formData, registrationDate: e.target.value })}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Church Hierarchy */}
        <div className="bg-white shadow sm:rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Church Hierarchy</h3>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="countryId" className="block text-sm font-medium text-gray-700">
                  Country
                </label>
                <select
                  id="countryId"
                  value={formData.countryId}
                  onChange={(e) => handleGeographicChange('countryId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="">Select Country</option>
                  {countries.map((country) => (
                    <option key={country.id} value={country.id}>
                      {country.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="regionId" className="block text-sm font-medium text-gray-700">
                  Region
                </label>
                <select
                  id="regionId"
                  value={formData.regionId}
                  onChange={(e) => handleGeographicChange('regionId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.countryId}
                >
                  <option value="">Select Region</option>
                  {regions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="districtId" className="block text-sm font-medium text-gray-700">
                  District
                </label>
                <select
                  id="districtId"
                  value={formData.districtId}
                  onChange={(e) => handleGeographicChange('districtId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.regionId}
                >
                  <option value="">Select District</option>
                  {districts.map((district) => (
                    <option key={district.id} value={district.id}>
                      {district.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="serviceRegionId" className="block text-sm font-medium text-gray-700">
                  Service Region
                </label>
                <select
                  id="serviceRegionId"
                  value={formData.serviceRegionId}
                  onChange={(e) => handleGeographicChange('serviceRegionId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.districtId}
                >
                  <option value="">Select Service Region</option>
                  {serviceRegions.map((region) => (
                    <option key={region.id} value={region.id}>
                      {region.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="centreId" className="block text-sm font-medium text-gray-700">
                  Service Centre
                </label>
                <select
                  id="centreId"
                  value={formData.centreId}
                  onChange={(e) => handleGeographicChange('centreId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.serviceRegionId}
                >
                  <option value="">Select Service Centre</option>
                  {centres.map((centre) => (
                    <option key={centre.id} value={centre.id}>
                      {centre.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="areaId" className="block text-sm font-medium text-gray-700">
                  Service Area
                </label>
                <select
                  id="areaId"
                  value={formData.areaId}
                  onChange={(e) => handleGeographicChange('areaId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.centreId}
                >
                  <option value="">Select Service Area</option>
                  {areas.map((area) => (
                    <option key={area.id} value={area.id}>
                      {area.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="zoneId" className="block text-sm font-medium text-gray-700">
                  Zone
                </label>
                <select
                  id="zoneId"
                  value={formData.zoneId}
                  onChange={(e) => handleGeographicChange('zoneId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.areaId}
                >
                  <option value="">Select Zone</option>
                  {zones.map((zone) => (
                    <option key={zone.id} value={zone.id}>
                      {zone.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="cellId" className="block text-sm font-medium text-gray-700">
                  Cell
                </label>
                <select
                  id="cellId"
                  value={formData.cellId}
                  onChange={(e) => handleGeographicChange('cellId', e.target.value)}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                  disabled={!formData.zoneId}
                >
                  <option value="">Select Cell</option>
                  {cells.map((cell) => (
                    <option key={cell.id} value={cell.id}>
                      {cell.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <UserPlusIcon className="-ml-1 mr-2 h-5 w-5" />
            {loading ? 'Registering...' : 'Register Member'}
          </button>
        </div>
      </form>
    </div>
  );
}
