import React, { useState, useEffect } from "react";

const MW_CL2 = 70.906; // g/mol available Cl2
const MW_NH2CL = 51.48; // g/mol NH2Cl
const MW_NAOCL = 74.442; // g/mol NaOCl

const CalculationForm = () => {
  //INPUTS:

  const [hypoConc, setHypoConc] = useState(10);
  const [hypoUnit, setHypoUnit] = useState("wv_cl2"); // "wv_cl2" | "ww_naocl"
  const [specificGravity, setSpecificGravity] = useState(1.165);
  const [chloramineBasis, setChloramineBasis] = useState("cl2"); // "cl2" | "nh2cl"
  const [reservoirVolume, setReservoirVolume] = useState(15);
  const [reservoirLevel, setReservoirLevel] = useState(50);
  const [dailyFlow, setDailyFlow] = useState(4);
  const [incomingFreeChlorineLevel, setIncomingFreeChlorineLevel] = useState(0);
  const [incomingChloramineLevel, setIncomingChloramineLevel] = useState(1);
  const [currentFreeChlorineLevel, setCurrentFreeChlorineLevel] = useState(0);
  const [currentChloramineLevel, setCurrentChloramineLevel] = useState(0.5);
  const [targetFreeChlorine, setTargetFreeChlorine] = useState(1);
  const [doseRate, setDoseRate] = useState(7.5);

  //OUTPUTS:

  const [validationError, setValidationError] = useState("");
  const [
    outputLitresRequiredToBreakPointReservoir,
    setOutputLitresRequiredToBreakpointReservoir,
  ] = useState(0);
  const [outputTimeToBreakpointReservoir, setOutputTimeToBreakpointReservoir] =
    useState(0);
  const [
    outputLitresHypoToIncreaseFreeInReservoir,
    setOutputLitresHypoToIncreaseFreeInReservoir,
  ] = useState(0);
  const [
    outputTimeToIncreaseFreeInReservoir,
    setOutputTimeToIncreaseFreeInReservoir,
  ] = useState(0);
  const [
    outputLitresHypoRequiredToBreakpointIncoming,
    setOutputLitresHypoRequiredToBreakpointIncoming,
  ] = useState(0);
  const [outputTimeToBreakpointIncoming, setOutputTimeToBreakpointIncoming] =
    useState(0);
  const [
    outputLitresHypoToIncreaseFreeIncoming,
    setOutputLitresHypoToIncreaseFreeIncoming,
  ] = useState(0);
  const [
    outputTimeToIncreaseFreeIncoming,
    setOutputTimeToIncreaseFreeIncoming,
  ] = useState(0);

  //EVENT HANDLERS:

  const handleHypoConcChange = (e) => {
    setHypoConc(Number(e.target.value));
  };
  const handleHypoUnitChange = (e) => {
    setHypoUnit(e.target.value);
  };
  const handleSpecificGravityChange = (e) => {
    setSpecificGravity(Number(e.target.value));
  };
  const handleChloramineBasisChange = (e) => {
    setChloramineBasis(e.target.value);
  };
  const handleReservoirVolumeChange = (e) => {
    setReservoirVolume(Number(e.target.value));
  };
  const handleReservoirLevelChange = (e) => {
    setReservoirLevel(Number(e.target.value));
  };

  const handleInput3Change = (e) => {
    setDailyFlow(Number(e.target.value));
  };
  const handleIncomingFreeChange = (e) => {
    setIncomingFreeChlorineLevel(Number(e.target.value));
  };
  const handleInput4Change = (e) => {
    setIncomingChloramineLevel(Number(e.target.value));
  };
  const handleInput5Change = (e) => {
    setCurrentFreeChlorineLevel(Number(e.target.value));
  };
  const handleInput6Change = (e) => {
    setCurrentChloramineLevel(Number(e.target.value));
  };
  const handleInput7Change = (e) => {
    setTargetFreeChlorine(Number(e.target.value));
  };
  const handleInput8Change = (e) => {
    setDoseRate(Number(e.target.value));
  };

  useEffect(() => {
    const resetOutputs = (message) => {
      setValidationError(message);
      setOutputLitresRequiredToBreakpointReservoir(0);
      setOutputTimeToBreakpointReservoir(0);
      setOutputLitresHypoToIncreaseFreeInReservoir(0);
      setOutputTimeToIncreaseFreeInReservoir(0);
      setOutputLitresHypoRequiredToBreakpointIncoming(0);
      setOutputTimeToBreakpointIncoming(0);
      setOutputLitresHypoToIncreaseFreeIncoming(0);
      setOutputTimeToIncreaseFreeIncoming(0);
    };

    const calculateOutputs = () => {
      // Ideal breakpoint oxidation of monochloramine to nitrogen gas:
      // 2 NH2Cl + HOCl -> N2 + H2O + 3 H+ + 3 Cl-
      // Stoichiometric requirement: 0.5 mol HOCl (equivalent to 0.5 mol Cl2) per mol NH2Cl
      // (~7.6:1 Cl2:N mass ratio). Real-world breakpoint demand above 7.6:1 varies with
      // organics, side reactions, and reduced species; verify with jar testing.

      const inputs = [
        hypoConc,
        specificGravity,
        reservoirVolume,
        reservoirLevel,
        dailyFlow,
        incomingFreeChlorineLevel,
        incomingChloramineLevel,
        currentFreeChlorineLevel,
        currentChloramineLevel,
        targetFreeChlorine,
        doseRate,
      ];
      if (inputs.some((v) => !Number.isFinite(v))) {
        resetOutputs("All numeric inputs must be finite numbers.");
        return;
      }
      if (hypoConc <= 0) {
        resetOutputs("Hypochlorite concentration must be greater than 0%.");
        return;
      }
      if (hypoUnit === "ww_naocl" && specificGravity <= 0) {
        resetOutputs("Solution specific gravity must be greater than 0.");
        return;
      }
      if (doseRate <= 0) {
        resetOutputs("Dose rate must be greater than 0 L/hr.");
        return;
      }
      if (
        reservoirVolume < 0 ||
        reservoirLevel < 0 ||
        dailyFlow < 0 ||
        incomingFreeChlorineLevel < 0 ||
        incomingChloramineLevel < 0 ||
        currentFreeChlorineLevel < 0 ||
        currentChloramineLevel < 0 ||
        targetFreeChlorine < 0
      ) {
        resetOutputs("Volumes, levels, flows, and concentrations cannot be negative.");
        return;
      }
      if (reservoirLevel > 100) {
        resetOutputs("Reservoir level cannot exceed 100%.");
        return;
      }

      setValidationError("");

      // Available chlorine basis (consistent across all breakpoint and free-Cl2 steps):
      // - % w/v available Cl2: 10% w/v = 100 g available Cl2 / L
      // - % w/w NaOCl: 10% w/w * SG * 1000 g/L * (MW_CL2 / MW_NAOCL) = g available Cl2 / L
      const hypoGramsAvailCl2PerLitre =
        hypoUnit === "ww_naocl"
          ? (hypoConc / 100) * 1000 * specificGravity * (MW_CL2 / MW_NAOCL)
          : (hypoConc / 100) * 1000;
      const hypoMolesPerLitre = hypoGramsAvailCl2PerLitre / MW_CL2;
      const chloramineMW = chloramineBasis === "nh2cl" ? MW_NH2CL : MW_CL2;

      // CALCULATION STEPS

      //STEP 1: Moles of chloramine in reservoir

      const currentVolume = reservoirVolume * (reservoirLevel / 100);
      const currentChloramineLevelInGrams = currentChloramineLevel / 1000;
      const currentLitres = currentVolume * 1000000;
      const numberOfMolesChloraminePerLitre =
        currentChloramineLevelInGrams / chloramineMW; //n = m / mw
      const numberOfMolesChloramineTotal =
        numberOfMolesChloraminePerLitre * currentLitres;

      //STEP 2: Moles of free chlorine (as Cl2/HOCl eq.) required to breakpoint reservoir

      const numberOfMolesFreeToBreakpoint = numberOfMolesChloramineTotal / 2;

      //STEP 3: Volume of hypochlorite required to breakpoint reservoir

      const litresHypoRequiredToBreakpoint =
        numberOfMolesFreeToBreakpoint / hypoMolesPerLitre;

      //STEP 4: Time required to reach breakpoint

      const timeToBreakpoint = litresHypoRequiredToBreakpoint / doseRate;

      //STEP 5: Moles of incoming Chloramine per day

      const IncomingChloramineInGrams = incomingChloramineLevel / 1000;
      const incomingLitres = dailyFlow * 1000000;
      const numberOfMolesChloraminePerLitreIncoming =
        IncomingChloramineInGrams / chloramineMW; //n = m / mw
      const numberOfMolesChloramineTotalIncoming =
        numberOfMolesChloraminePerLitreIncoming * incomingLitres;

      //STEP 6: Moles of free chlorine required to breakpoint incoming

      const numberOfMolesFreeToBreakpointIncoming =
        numberOfMolesChloramineTotalIncoming / 2;

      //STEP 7: Volume of hypochlorite required to breakpoint incoming

      const litresHypoRequiredToBreakpointIncoming =
        numberOfMolesFreeToBreakpointIncoming / hypoMolesPerLitre;

      //STEP 8: Time required to breakpoint incoming

      const timeToBreakpointIncoming =
        litresHypoRequiredToBreakpointIncoming / doseRate;

      //STEP 9: Volume of hypo required to achieve free target in Reservoir after breakpoint

      const currentFreeInGrams = currentFreeChlorineLevel / 1000;
      const targetFreeInGrams = targetFreeChlorine / 1000;
      const gramsFreeChlorineToIncreaseFreeInReservoir =
        Math.max(0, targetFreeInGrams - currentFreeInGrams) * currentLitres;
      const litresHypoToIncreaseFreeInReservoir =
        gramsFreeChlorineToIncreaseFreeInReservoir / hypoGramsAvailCl2PerLitre;

      //STEP 10: Time required to achieve free target in Reservoir after breakpoint

      const timeToIncreaseFreeInReservoir =
        litresHypoToIncreaseFreeInReservoir / doseRate;

      //STEP 11: Volume of hypo to achieve free target in daily flow after breakpointing

      const incomingFreeInGrams = incomingFreeChlorineLevel / 1000;
      const gramsFreeChlorineToIncreaseFreeIncoming =
        Math.max(0, targetFreeInGrams - incomingFreeInGrams) * incomingLitres;
      const litresHypoToIncreaseFreeIncoming =
        gramsFreeChlorineToIncreaseFreeIncoming / hypoGramsAvailCl2PerLitre;

      //STEP 12: Time required to achieve free target in daily flow after breakpointing

      const timeToIncreaseFreeIncoming =
        litresHypoToIncreaseFreeIncoming / doseRate;

      //SET OUTPUTS:

      setOutputLitresRequiredToBreakpointReservoir(
        litresHypoRequiredToBreakpoint
      );
      setOutputTimeToBreakpointReservoir(timeToBreakpoint);

      setOutputLitresHypoToIncreaseFreeInReservoir(
        litresHypoToIncreaseFreeInReservoir
      );

      setOutputTimeToIncreaseFreeInReservoir(timeToIncreaseFreeInReservoir);

      setOutputLitresHypoRequiredToBreakpointIncoming(
        litresHypoRequiredToBreakpointIncoming
      );
      setOutputTimeToBreakpointIncoming(timeToBreakpointIncoming);
      setOutputLitresHypoToIncreaseFreeIncoming(
        litresHypoToIncreaseFreeIncoming
      );
      setOutputTimeToIncreaseFreeIncoming(timeToIncreaseFreeIncoming);
    };

    calculateOutputs(); // Call the calculation function initially

    // Call the calculation function whenever the inputs change
  }, [
    hypoConc,
    hypoUnit,
    specificGravity,
    chloramineBasis,
    reservoirVolume,
    reservoirLevel,
    dailyFlow,
    incomingFreeChlorineLevel,
    incomingChloramineLevel,
    currentFreeChlorineLevel,
    currentChloramineLevel,
    targetFreeChlorine,
    doseRate,
  ]);

  const chloramineUnitLabel =
    chloramineBasis === "nh2cl" ? "mg/L as NH₂Cl" : "mg/L as Cl₂";
  const totalDailyHours =
    outputTimeToBreakpointIncoming + outputTimeToIncreaseFreeIncoming;
  const totalCombinedHours =
    outputTimeToBreakpointReservoir +
    outputTimeToIncreaseFreeInReservoir +
    totalDailyHours;

  return (
    <div className="app-container">
      <div className="form-container">
        <form
          className="form"
          //onSubmit={handleSubmit}
        >
          <label>
            Hypochlorite Concentration Basis:
            <select value={hypoUnit} onChange={handleHypoUnitChange}>
              <option value="wv_cl2">% w/v available Cl₂</option>
              <option value="ww_naocl">% w/w NaOCl</option>
            </select>
          </label>
          <label>
            Hypochlorite Concentration (
            {hypoUnit === "ww_naocl" ? "% w/w NaOCl" : "% w/v available Cl₂"}):
            <input
              type="number"
              min="0"
              step="any"
              value={hypoConc}
              onChange={handleHypoConcChange}
            />
          </label>
          {hypoUnit === "ww_naocl" && (
            <label>
              Solution Specific Gravity (SG):
              <input
                type="number"
                min="0"
                step="0.001"
                value={specificGravity}
                onChange={handleSpecificGravityChange}
              />
            </label>
          )}
          <label>
            Chloramine Measurement Basis:
            <select
              value={chloramineBasis}
              onChange={handleChloramineBasisChange}
            >
              <option value="cl2">mg/L as Cl₂ (DPD meter)</option>
              <option value="nh2cl">mg/L as NH₂Cl</option>
            </select>
          </label>
          <label>
            Reservoir Capacity (ML):
            <input
              type="number"
              min="0"
              step="any"
              value={reservoirVolume}
              onChange={handleReservoirVolumeChange}
            />
          </label>
          <label>
            Reservoir Level (%):
            <input
              type="number"
              min="0"
              max="100"
              step="any"
              value={reservoirLevel}
              onChange={handleReservoirLevelChange}
            />
          </label>

          <label>
            Daily Flow (ML):
            <input
              type="number"
              min="0"
              step="any"
              value={dailyFlow}
              onChange={handleInput3Change}
            />
          </label>

          <label>
            Incoming Free Chlorine Level (mg/L as Cl₂):
            <input
              type="number"
              min="0"
              step="any"
              value={incomingFreeChlorineLevel}
              onChange={handleIncomingFreeChange}
            />
          </label>

          <label>
            Incoming Chloramine Level ({chloramineUnitLabel}):
            <input
              type="number"
              min="0"
              step="any"
              value={incomingChloramineLevel}
              onChange={handleInput4Change}
            />
          </label>

          <label>
            Current Free Chlorine Level (mg/L as Cl₂):
            <input
              type="number"
              min="0"
              step="any"
              value={currentFreeChlorineLevel}
              onChange={handleInput5Change}
            />
          </label>

          <label>
            Current Chloramine Level ({chloramineUnitLabel}):
            <input
              type="number"
              min="0"
              step="any"
              value={currentChloramineLevel}
              onChange={handleInput6Change}
            />
          </label>

          <label>
            Target Free Chlorine (mg/L as Cl₂):
            <input
              type="number"
              min="0"
              step="any"
              value={targetFreeChlorine}
              onChange={handleInput7Change}
            />
          </label>

          <label>
            Dose Rate (L/hr):
            <input
              type="number"
              min="0"
              step="any"
              value={doseRate}
              onChange={handleInput8Change}
            />
          </label>
        </form>
      </div>

      <div className="outputs-container">
        {validationError && (
          <div className="info" role="alert" style={{ color: "#b91c1c" }}>
            <strong>Input error:</strong> {validationError}
          </div>
        )}
        {!validationError && totalDailyHours > 24 && (
          <div className="info" role="alert" style={{ color: "#b45309" }}>
            <strong>Pump capacity warning:</strong> Daily inflow dosing alone
            requires {totalDailyHours.toFixed(1)} Hrs (&gt; 24 Hrs/day).
            Increase the dose rate or pump capacity.
          </div>
        )}
        {!validationError &&
          totalDailyHours <= 24 &&
          totalCombinedHours > 24 && (
            <div className="info" role="alert" style={{ color: "#b45309" }}>
              <strong>Pump capacity warning:</strong> Combined reservoir + daily
              inflow dosing requires {totalCombinedHours.toFixed(1)} Hrs (&gt;
              24 Hrs). Increase pump rate or stage reservoir breakpointing over
              multiple days.
            </div>
          )}
        <div className="info">
          Note: Breakpoint calculation uses ideal stoichiometry (0.5 mol HOCl
          per mol NH₂Cl, ~7.6:1 Cl₂:N mass ratio). Real-world breakpoint demand
          above 7.6:1 varies with organics and water quality; verify with grab
          samples or jar testing.
        </div>
        <div className="outputs-section">
          <h3>
            To breakpoint <span>reservoir</span> and achieve target free
            chlorine level:
          </h3>

          <div className="card">
            <div className="output">
              {(
                outputLitresRequiredToBreakPointReservoir +
                outputLitresHypoToIncreaseFreeInReservoir
              ).toFixed(1)}{" "}
              L
            </div>
            <div> hypochlorite dosed over</div>
            <div className="output">
              {(
                outputTimeToBreakpointReservoir +
                outputTimeToIncreaseFreeInReservoir
              ).toFixed(1)}{" "}
              Hrs
            </div>
          </div>

          <div className="info">
            {outputLitresRequiredToBreakPointReservoir.toFixed(1)} L dosed over{" "}
            {outputTimeToBreakpointReservoir.toFixed(1)} Hrs to reach breakpoint
          </div>
          <div className="info">
            {outputLitresHypoToIncreaseFreeInReservoir.toFixed(1)} L dosed over{" "}
            {outputTimeToIncreaseFreeInReservoir.toFixed(1)} Hrs to increase
            free chlorine to target level{" "}
          </div>
        </div>
        <div className="outputs-section">
          <h3>
            To breakpoint <span>daily inflow</span> and achieve target free
            chlorine level
          </h3>
          <div className="info">
            (Daily dose required to maintain the free chlorine setpoint)
          </div>

          <div className="card">
            <div className="output">
              {(
                outputLitresHypoRequiredToBreakpointIncoming +
                outputLitresHypoToIncreaseFreeIncoming
              ).toFixed(1)}{" "}
              L
            </div>
            <div> hypochlorite dosed over</div>
            <div className="output">
              {(
                outputTimeToBreakpointIncoming +
                outputTimeToIncreaseFreeIncoming
              ).toFixed(1)}{" "}
              Hrs
            </div>
          </div>

          <div className="info">
            {outputLitresHypoRequiredToBreakpointIncoming.toFixed(1)} L dosed
            over {outputTimeToBreakpointIncoming.toFixed(1)} Hrs to reach
            breakpoint
          </div>
          <div className="info">
            {outputLitresHypoToIncreaseFreeIncoming.toFixed(1)} L dosed over{" "}
            {outputTimeToIncreaseFreeIncoming.toFixed(1)} Hrs to increase free
            chlorine to target level{" "}
          </div>
          <br />
          <div className="info">
            {" "}
            Reservoir + Daily Inflow: A total of{" "}
            {(
              outputLitresRequiredToBreakPointReservoir +
              outputLitresHypoToIncreaseFreeInReservoir +
              outputLitresHypoRequiredToBreakpointIncoming +
              outputLitresHypoToIncreaseFreeIncoming
            ).toFixed(1)}{" "}
            L dosed over{" "}
            {(
              outputTimeToBreakpointReservoir +
              outputTimeToIncreaseFreeInReservoir +
              outputTimeToBreakpointIncoming +
              outputTimeToIncreaseFreeIncoming
            ).toFixed(1)}{" "}
            Hrs required to breakpoint and achieve target free chlorine level{" "}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalculationForm;
