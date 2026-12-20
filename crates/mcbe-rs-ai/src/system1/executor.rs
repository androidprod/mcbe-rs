//! System 1 executor connecting [`Policy`] selection with [`SkillExecutor`].

use crate::memory::MemoryDb;
use crate::minecraft::MinecraftAdapter;
use crate::skills::{SkillExecutionOutcome, SkillExecutor};
use crate::system0::System0Guard;
use crate::system1::policy::{Policy, PolicyContext, PolicyDecision};
use std::sync::Arc;

pub struct System1Executor {
    policy: Arc<dyn Policy>,
    skill_executor: SkillExecutor,
}

impl System1Executor {
    pub fn new(policy: Arc<dyn Policy>, skill_executor: SkillExecutor) -> Self {
        Self {
            policy,
            skill_executor,
        }
    }

    pub fn policy_name(&self) -> &'static str {
        self.policy.name()
    }

    pub fn skill_executor(&self) -> &SkillExecutor {
        &self.skill_executor
    }

    pub fn decide(&self, ctx: &PolicyContext<'_>) -> PolicyDecision {
        let available = self.skill_executor.registry().names();
        self.policy.select(ctx, &available)
    }

    #[allow(clippy::too_many_arguments)]
    pub async fn step(
        &self,
        ctx: &PolicyContext<'_>,
        system0: &mut System0Guard,
        adapter: &dyn MinecraftAdapter,
        memory: Option<&MemoryDb>,
        episode_id: Option<&str>,
        goal_id: Option<&str>,
    ) -> (PolicyDecision, SkillExecutionOutcome) {
        let decision = self.decide(ctx);
        let outcome = self
            .skill_executor
            .execute(
                &decision.skill_name,
                &decision.parameters,
                ctx.observation,
                system0,
                adapter,
                memory,
                episode_id,
                goal_id,
            )
            .await;
        (decision, outcome)
    }
}
